package com.cajuconecta.service;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.domain.Interest;
import com.cajuconecta.domain.ServicePost;
import com.cajuconecta.domain.ServiceType;
import com.cajuconecta.domain.User;
import com.cajuconecta.repository.ServicePostRepository;
import com.cajuconecta.util.Geo;
import com.cajuconecta.web.ApiException;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ServicePostService {
    public static final List<String> CATEGORIES = List.of("Elétrica e reparos", "Hidráulica", "Pintura", "Costura",
            "Culinária", "Aulas e reforço", "Informática", "Jardinagem", "Artesanato", "Cuidados e companhia",
            "Transporte", "Outros");

    private final ServicePostRepository posts;
    private final UserService userService;

    public ServicePostService(ServicePostRepository posts, UserService userService) {
        this.posts = posts;
        this.userService = userService;
    }

    private ServiceDto dto(ServicePost s, UUID meId, Double dist) {
        return new ServiceDto(s.getId(), s.getType().name(), s.getTitle(), s.getDescription(), s.getCategory(),
                s.getCity(), s.getNeighborhood(), s.isActive(), s.getCreatedAt(), Mappers.pub(s.getAuthor()), dist,
                s.getAuthor().getId().equals(meId));
    }

    private ServicePost requireOwned(UUID meId, UUID id) {
        ServicePost s = posts.findById(id).filter(ServicePost::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Anúncio não encontrado."));
        if (!s.getAuthor().getId().equals(meId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Este anúncio não é seu.");
        }
        return s;
    }

    private void fill(ServicePost s, ServiceRequest r, User me) {
        s.setType(r.type());
        s.setTitle(r.title().trim());
        s.setDescription(r.description().trim());
        s.setCategory(r.category().trim());
        s.setCity(r.city() == null || r.city().isBlank() ? me.getCity() : r.city().trim());
        s.setNeighborhood(r.neighborhood() == null || r.neighborhood().isBlank() ? me.getNeighborhood() : r.neighborhood().trim());
        s.setLatitude(r.latitude() != null ? r.latitude() : me.getLatitude());
        s.setLongitude(r.longitude() != null ? r.longitude() : me.getLongitude());
    }

    @Transactional
    public ServiceDto create(UUID meId, ServiceRequest r) {
        User me = userService.require(meId);
        ServicePost s = new ServicePost();
        s.setAuthor(me);
        fill(s, r, me);
        posts.save(s);
        return dto(s, meId, null);
    }

    @Transactional
    public ServiceDto update(UUID meId, UUID id, ServiceRequest r) {
        ServicePost s = requireOwned(meId, id);
        fill(s, r, userService.require(meId));
        return dto(s, meId, null);
    }

    @Transactional
    public void delete(UUID meId, UUID id) {
        requireOwned(meId, id).setActive(false);
    }

    @Transactional(readOnly = true)
    public ServiceDto get(UUID meId, UUID id) {
        ServicePost s = posts.findById(id).filter(ServicePost::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Anúncio não encontrado."));
        User me = userService.require(meId);
        return dto(s, meId, Geo.distanceKm(me.getLatitude(), me.getLongitude(), s.getLatitude(), s.getLongitude()));
    }

    @Transactional(readOnly = true)
    public List<ServiceDto> mine(UUID meId) {
        return posts.findByAuthorIdOrderByCreatedAtDesc(meId).stream().filter(ServicePost::isActive)
                .map(s -> dto(s, meId, null)).toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceDto> search(UUID meId, String q, String category, ServiceType type, Double radiusKm) {
        User me = userService.require(meId);
        double radius = Geo.clampRadius(radiusKm);
        List<ServicePost> candidates;
        if (me.getLatitude() != null && me.getLongitude() != null) {
            double[] b = Geo.box(me.getLatitude(), me.getLongitude(), radius);
            candidates = posts.findNearby(b[0], b[1], b[2], b[3]);
        } else if (me.getCity() != null && !me.getCity().isBlank()) {
            candidates = posts.findTop300ByActiveTrueAndCityIgnoreCaseOrderByCreatedAtDesc(me.getCity());
        } else {
            candidates = posts.findTop300ByActiveTrueOrderByCreatedAtDesc();
        }
        String needle = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);
        Set<String> myInterests = me.getInterests().stream().map(Interest::getName)
                .map(n -> n.toLowerCase(Locale.ROOT)).collect(Collectors.toSet());
        record Scored(ServicePost s, Double d, double score) {}
        return candidates.stream()
                .filter(s -> type == null || s.getType() == type)
                .filter(s -> category == null || category.isBlank() || s.getCategory().equalsIgnoreCase(category))
                .filter(s -> needle.isEmpty()
                        || s.getTitle().toLowerCase(Locale.ROOT).contains(needle)
                        || s.getDescription().toLowerCase(Locale.ROOT).contains(needle)
                        || s.getCategory().toLowerCase(Locale.ROOT).contains(needle))
                .map(s -> {
                    Double d = Geo.distanceKm(me.getLatitude(), me.getLongitude(), s.getLatitude(), s.getLongitude());
                    double bonus = myInterests.contains(s.getCategory().toLowerCase(Locale.ROOT)) ? 10 : 0;
                    return new Scored(s, d, bonus - (d == null ? 0 : Math.min(d, 100) * 0.2));
                })
                .filter(x -> x.d() == null || x.d() <= radius)
                .sorted(Comparator.comparingDouble(Scored::score).reversed())
                .limit(60)
                .map(x -> dto(x.s(), meId, x.d()))
                .toList();
    }
}
