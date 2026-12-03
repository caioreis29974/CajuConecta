package com.cajuconecta.web;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.domain.Interest;
import com.cajuconecta.repository.InterestRepository;
import com.cajuconecta.service.Mappers;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class InterestController {
    private final InterestRepository interests;

    public InterestController(InterestRepository interests) {
        this.interests = interests;
    }

    @GetMapping("/interests")
    public List<InterestDto> all() {
        return interests.findAll().stream().sorted(Comparator.comparing(Interest::getName)).map(Mappers::interest).toList();
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok");
    }
}
