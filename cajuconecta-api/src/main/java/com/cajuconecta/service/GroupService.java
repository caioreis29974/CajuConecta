package com.cajuconecta.service;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.domain.CommunityGroup;
import com.cajuconecta.domain.Interest;
import com.cajuconecta.domain.User;
import com.cajuconecta.repository.GroupRepository;
import com.cajuconecta.repository.InterestRepository;
import com.cajuconecta.util.Geo;
import com.cajuconecta.web.ApiException;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GroupService {
    private final GroupRepository groups;
    private final InterestRepository interests;
    private final UserService userService;

    public GroupService(GroupRepository groups, InterestRepository interests, UserService userService) {
        this.groups = groups;
        this.interests = interests;
        this.userService = userService;
    }

    private GroupDto dto(CommunityGroup g, UUID meId, Double dist, int shared) {
        boolean member = g.getMembers().stream().anyMatch(m -> m.getId().equals(meId));
        return new GroupDto(g.getId(), g.getName(), g.getDescription(), g.getCity(), g.getNeighborhood(),
                g.getOwner().getName(), g.getMembers().size(), member, g.getOwner().getId().equals(meId),
                Mappers.interests(g.getInterests()), shared, dist);
    }

    CommunityGroup require(UUID id) {
        return groups.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Grupo não encontrado."));
    }

    @Transactional
    public GroupDto create(UUID meId, GroupRequest r) {
        User me = userService.require(meId);
        CommunityGroup g = new CommunityGroup();
        g.setName(r.name().trim());
        g.setDescription(r.description() == null || r.description().isBlank() ? null : r.description().trim());
        g.setCity(r.city() == null || r.city().isBlank() ? me.getCity() : r.city().trim());
        g.setNeighborhood(r.neighborhood() == null || r.neighborhood().isBlank() ? me.getNeighborhood() : r.neighborhood().trim());
        g.setLatitude(r.latitude() != null ? r.latitude() : me.getLatitude());
        g.setLongitude(r.longitude() != null ? r.longitude() : me.getLongitude());
        g.setOwner(me);
        g.getMembers().add(me);
        if (r.interestIds() != null && !r.interestIds().isEmpty()) {
            g.setInterests(new HashSet<>(interests.findAllById(r.interestIds())));
        }
        groups.save(g);
        return dto(g, meId, null, 0);
    }

    @Transactional(readOnly = true)
    public GroupDto get(UUID meId, UUID id) {
        CommunityGroup g = require(id);
        User me = userService.require(meId);
        Double d = Geo.distanceKm(me.getLatitude(), me.getLongitude(), g.getLatitude(), g.getLongitude());
        Set<Long> mine = me.getInterests().stream().map(Interest::getId).collect(Collectors.toSet());
        int shared = (int) g.getInterests().stream().filter(i -> mine.contains(i.getId())).count();
        return dto(g, meId, d, shared);
    }

    @Transactional(readOnly = true)
    public List<GroupDto> mine(UUID meId) {
        return groups.findByMember(meId).stream().map(g -> dto(g, meId, null, 0)).toList();
    }

    @Transactional(readOnly = true)
    public List<GroupDto> discover(UUID meId, Double radiusKm, Long interestId) {
        User me = userService.require(meId);
        double radius = Geo.clampRadius(radiusKm);
        List<CommunityGroup> candidates;
        if (me.getLatitude() != null && me.getLongitude() != null) {
            double[] b = Geo.box(me.getLatitude(), me.getLongitude(), radius);
            candidates = groups.findNearby(b[0], b[1], b[2], b[3]);
        } else if (me.getCity() != null && !me.getCity().isBlank()) {
            candidates = groups.findTop300ByCityIgnoreCaseOrderByCreatedAtDesc(me.getCity());
        } else {
            candidates = groups.findTop300ByOrderByCreatedAtDesc();
        }
        Set<Long> mine = me.getInterests().stream().map(Interest::getId).collect(Collectors.toSet());
        record Scored(CommunityGroup g, Double d, int shared, double score) {}
        return candidates.stream()
                .filter(g -> interestId == null || g.getInterests().stream().anyMatch(i -> i.getId().equals(interestId)))
                .map(g -> {
                    Double d = Geo.distanceKm(me.getLatitude(), me.getLongitude(), g.getLatitude(), g.getLongitude());
                    int shared = (int) g.getInterests().stream().filter(i -> mine.contains(i.getId())).count();
                    return new Scored(g, d, shared, shared * 10.0 - (d == null ? 0 : Math.min(d, 100) * 0.2));
                })
                .filter(s -> s.d() == null || s.d() <= radius)
                .sorted(Comparator.comparingDouble(Scored::score).reversed())
                .limit(50)
                .map(s -> dto(s.g(), meId, s.d(), s.shared()))
                .toList();
    }

    @Transactional
    public GroupDto join(UUID meId, UUID id) {
        CommunityGroup g = require(id);
        User me = userService.require(meId);
        if (g.getMembers().stream().noneMatch(m -> m.getId().equals(meId))) {
            g.getMembers().add(me);
        }
        return dto(g, meId, null, 0);
    }

    @Transactional
    public GroupDto leave(UUID meId, UUID id) {
        CommunityGroup g = require(id);
        if (g.getOwner().getId().equals(meId)) {
            throw new ApiException(HttpStatus.CONFLICT, "Quem criou o grupo não pode sair dele.");
        }
        g.getMembers().removeIf(m -> m.getId().equals(meId));
        return dto(g, meId, null, 0);
    }

    @Transactional(readOnly = true)
    public List<PublicUserDto> members(UUID meId, UUID id) {
        CommunityGroup g = require(id);
        if (g.getMembers().stream().noneMatch(m -> m.getId().equals(meId))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Entre no grupo para ver os participantes.");
        }
        return g.getMembers().stream().filter(User::isEnabled).map(Mappers::pub).toList();
    }
}
