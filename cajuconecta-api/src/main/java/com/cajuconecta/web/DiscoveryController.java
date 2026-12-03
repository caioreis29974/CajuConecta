package com.cajuconecta.web;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.service.DiscoveryService;
import com.cajuconecta.service.GroupService;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/discover")
public class DiscoveryController {
    private final DiscoveryService discovery;
    private final GroupService groups;

    public DiscoveryController(DiscoveryService discovery, GroupService groups) {
        this.discovery = discovery;
        this.groups = groups;
    }

    @GetMapping("/people")
    public List<PersonSuggestion> people(@AuthenticationPrincipal UUID me,
                                         @RequestParam(required = false) Double radiusKm,
                                         @RequestParam(required = false) Long interestId) {
        return discovery.people(me, radiusKm, interestId);
    }

    @GetMapping("/groups")
    public List<GroupDto> groups(@AuthenticationPrincipal UUID me,
                                 @RequestParam(required = false) Double radiusKm,
                                 @RequestParam(required = false) Long interestId) {
        return groups.discover(me, radiusKm, interestId);
    }
}
