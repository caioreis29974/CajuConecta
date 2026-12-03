package com.cajuconecta.service;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.domain.Interest;
import com.cajuconecta.domain.User;
import com.cajuconecta.repository.UserRepository;
import com.cajuconecta.util.Geo;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DiscoveryService {
    private final UserRepository users;
    private final UserService userService;

    public DiscoveryService(UserRepository users, UserService userService) {
        this.users = users;
        this.userService = userService;
    }

    private record Scored(User user, Double distance, List<Interest> shared, double score) {}

    @Transactional(readOnly = true)
    public List<PersonSuggestion> people(UUID meId, Double radiusKm, Long interestId) {
        User me = userService.require(meId);
        double radius = Geo.clampRadius(radiusKm);
        List<User> candidates;
        if (me.getLatitude() != null && me.getLongitude() != null) {
            double[] b = Geo.box(me.getLatitude(), me.getLongitude(), radius);
            candidates = users.findNearby(meId, b[0], b[1], b[2], b[3]);
        } else if (me.getCity() != null && !me.getCity().isBlank()) {
            candidates = users.findTop300ByEnabledTrueAndIdNotAndCityIgnoreCaseOrderByCreatedAtDesc(meId, me.getCity());
        } else {
            candidates = users.findTop300ByEnabledTrueAndIdNotOrderByCreatedAtDesc(meId);
        }
        Set<Long> mine = me.getInterests().stream().map(Interest::getId).collect(Collectors.toSet());
        return candidates.stream()
                .filter(c -> interestId == null || c.getInterests().stream().anyMatch(i -> i.getId().equals(interestId)))
                .map(c -> {
                    Double d = Geo.distanceKm(me.getLatitude(), me.getLongitude(), c.getLatitude(), c.getLongitude());
                    List<Interest> shared = c.getInterests().stream().filter(i -> mine.contains(i.getId())).toList();
                    double score = shared.size() * 10.0 - (d == null ? 0 : Math.min(d, 100) * 0.2);
                    return new Scored(c, d, shared, score);
                })
                .filter(s -> s.distance() == null || s.distance() <= radius)
                .sorted(Comparator.comparingDouble(Scored::score).reversed())
                .limit(50)
                .map(s -> new PersonSuggestion(Mappers.pub(s.user()), s.distance(), Mappers.interests(s.shared())))
                .toList();
    }
}
