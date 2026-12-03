package com.cajuconecta.web;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.service.GroupService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/groups")
public class GroupController {
    private final GroupService groups;

    public GroupController(GroupService groups) {
        this.groups = groups;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GroupDto create(@AuthenticationPrincipal UUID me, @Valid @RequestBody GroupRequest r) {
        return groups.create(me, r);
    }

    @GetMapping("/mine")
    public List<GroupDto> mine(@AuthenticationPrincipal UUID me) {
        return groups.mine(me);
    }

    @GetMapping("/{id}")
    public GroupDto get(@AuthenticationPrincipal UUID me, @PathVariable UUID id) {
        return groups.get(me, id);
    }

    @GetMapping("/{id}/members")
    public List<PublicUserDto> members(@AuthenticationPrincipal UUID me, @PathVariable UUID id) {
        return groups.members(me, id);
    }

    @PostMapping("/{id}/join")
    public GroupDto join(@AuthenticationPrincipal UUID me, @PathVariable UUID id) {
        return groups.join(me, id);
    }

    @DeleteMapping("/{id}/join")
    public GroupDto leave(@AuthenticationPrincipal UUID me, @PathVariable UUID id) {
        return groups.leave(me, id);
    }
}
