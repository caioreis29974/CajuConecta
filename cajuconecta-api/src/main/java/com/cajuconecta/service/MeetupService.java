package com.cajuconecta.service;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.domain.CommunityGroup;
import com.cajuconecta.domain.Meetup;
import com.cajuconecta.domain.MeetupAttendance;
import com.cajuconecta.domain.User;
import com.cajuconecta.repository.MeetupAttendanceRepository;
import com.cajuconecta.repository.MeetupRepository;
import com.cajuconecta.util.Geo;
import com.cajuconecta.web.ApiException;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MeetupService {
    private final MeetupRepository meetups;
    private final MeetupAttendanceRepository attendances;
    private final UserService userService;
    private final GroupService groupService;

    public MeetupService(MeetupRepository meetups, MeetupAttendanceRepository attendances, UserService userService,
                         GroupService groupService) {
        this.meetups = meetups;
        this.attendances = attendances;
        this.userService = userService;
        this.groupService = groupService;
    }

    private MeetupDto dto(Meetup m, User me) {
        Double d = Geo.distanceKm(me.getLatitude(), me.getLongitude(), m.getLatitude(), m.getLongitude());
        CommunityGroup g = m.getGroup();
        return new MeetupDto(m.getId(), m.getTitle(), m.getDescription(), m.getLocationName(), m.getCity(),
                m.getLatitude(), m.getLongitude(), m.getStartsAt(), g == null ? null : g.getId(),
                g == null ? null : g.getName(), m.getCreator().getId(), m.getCreator().getName(),
                attendances.countByMeetupId(m.getId()), attendances.existsByMeetupIdAndUserId(m.getId(), me.getId()),
                m.getMaxParticipants(), m.isCancelled(), m.getCreator().getId().equals(me.getId()), d);
    }

    private Meetup require(UUID id) {
        return meetups.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Encontro não encontrado."));
    }

    @Transactional
    public MeetupDto create(UUID meId, MeetupRequest r) {
        User me = userService.require(meId);
        if (!r.startsAt().isAfter(Instant.now())) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "Escolha uma data e hora no futuro.");
        }
        Meetup m = new Meetup();
        m.setCreator(me);
        if (r.groupId() != null) {
            CommunityGroup g = groupService.require(r.groupId());
            if (g.getMembers().stream().noneMatch(u -> u.getId().equals(meId))) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Entre no grupo para criar encontros nele.");
            }
            m.setGroup(g);
        }
        m.setTitle(r.title().trim());
        m.setDescription(r.description() == null || r.description().isBlank() ? null : r.description().trim());
        m.setLocationName(r.locationName().trim());
        m.setCity(r.city() == null || r.city().isBlank() ? me.getCity() : r.city().trim());
        m.setLatitude(r.latitude() != null ? r.latitude() : me.getLatitude());
        m.setLongitude(r.longitude() != null ? r.longitude() : me.getLongitude());
        m.setStartsAt(r.startsAt());
        m.setMaxParticipants(r.maxParticipants());
        meetups.save(m);
        MeetupAttendance a = new MeetupAttendance();
        a.setMeetup(m);
        a.setUser(me);
        attendances.save(a);
        return dto(m, me);
    }

    @Transactional(readOnly = true)
    public List<MeetupDto> upcoming(UUID meId, Double radiusKm, UUID groupId) {
        User me = userService.require(meId);
        List<Meetup> list = groupId == null
                ? meetups.findUpcoming(Instant.now(), PageRequest.of(0, 300))
                : meetups.findUpcomingByGroup(Instant.now(), groupId, PageRequest.of(0, 300));
        boolean filter = radiusKm != null && me.getLatitude() != null && me.getLongitude() != null;
        double radius = Geo.clampRadius(radiusKm);
        return list.stream()
                .filter(m -> {
                    if (!filter) return true;
                    Double d = Geo.distanceKm(me.getLatitude(), me.getLongitude(), m.getLatitude(), m.getLongitude());
                    return d == null || d <= radius;
                })
                .limit(60)
                .map(m -> dto(m, me))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MeetupDto> mine(UUID meId) {
        User me = userService.require(meId);
        return attendances.findUpcomingByUser(meId, Instant.now()).stream().map(m -> dto(m, me)).toList();
    }

    @Transactional(readOnly = true)
    public MeetupDto get(UUID meId, UUID id) {
        return dto(require(id), userService.require(meId));
    }

    @Transactional
    public MeetupDto confirm(UUID meId, UUID id) {
        User me = userService.require(meId);
        Meetup m = require(id);
        if (m.isCancelled()) {
            throw new ApiException(HttpStatus.CONFLICT, "Este encontro foi cancelado.");
        }
        if (m.getStartsAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.CONFLICT, "Este encontro já aconteceu.");
        }
        if (!attendances.existsByMeetupIdAndUserId(id, meId)) {
            if (m.getMaxParticipants() != null && attendances.countByMeetupId(id) >= m.getMaxParticipants()) {
                throw new ApiException(HttpStatus.CONFLICT, "Este encontro já está com as vagas completas.");
            }
            MeetupAttendance a = new MeetupAttendance();
            a.setMeetup(m);
            a.setUser(me);
            attendances.save(a);
        }
        return dto(m, me);
    }

    @Transactional
    public MeetupDto unconfirm(UUID meId, UUID id) {
        User me = userService.require(meId);
        Meetup m = require(id);
        attendances.findByMeetupIdAndUserId(id, meId).ifPresent(attendances::delete);
        return dto(m, me);
    }

    @Transactional
    public void cancel(UUID meId, UUID id) {
        Meetup m = require(id);
        if (!m.getCreator().getId().equals(meId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Só quem criou o encontro pode cancelar.");
        }
        m.setCancelled(true);
    }
}
