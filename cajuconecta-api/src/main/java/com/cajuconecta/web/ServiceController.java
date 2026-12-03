package com.cajuconecta.web;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.domain.ServiceType;
import com.cajuconecta.service.ServicePostService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/services")
public class ServiceController {
    private final ServicePostService services;

    public ServiceController(ServicePostService services) {
        this.services = services;
    }

    @GetMapping
    public List<ServiceDto> search(@AuthenticationPrincipal UUID me,
                                   @RequestParam(required = false) String q,
                                   @RequestParam(required = false) String category,
                                   @RequestParam(required = false) ServiceType type,
                                   @RequestParam(required = false) Double radiusKm) {
        return services.search(me, q, category, type, radiusKm);
    }

    @GetMapping("/categories")
    public List<String> categories() {
        return ServicePostService.CATEGORIES;
    }

    @GetMapping("/mine")
    public List<ServiceDto> mine(@AuthenticationPrincipal UUID me) {
        return services.mine(me);
    }

    @GetMapping("/{id}")
    public ServiceDto get(@AuthenticationPrincipal UUID me, @PathVariable UUID id) {
        return services.get(me, id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceDto create(@AuthenticationPrincipal UUID me, @Valid @RequestBody ServiceRequest r) {
        return services.create(me, r);
    }

    @PutMapping("/{id}")
    public ServiceDto update(@AuthenticationPrincipal UUID me, @PathVariable UUID id,
                             @Valid @RequestBody ServiceRequest r) {
        return services.update(me, id, r);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal UUID me, @PathVariable UUID id) {
        services.delete(me, id);
    }
}
