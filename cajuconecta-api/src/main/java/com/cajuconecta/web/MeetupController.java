package com.cajuconecta.web;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.service.MeetupService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/meetups")
public class MeetupController {
    private final MeetupService meetups;

    public MeetupController(MeetupService meetups) {
        this.meetups = meetups;
    }

    @GetMapping
    public List<MeetupDto> upcoming(@AuthenticationPrincipal UUID me,
                                    @RequestParam(required = false) Double radiusKm,
                                    @RequestParam(required = false) UUID groupId) {
        return meetups.upcoming(me, radiusKm, groupId);
    }

    @GetMapping("/mine")
    public List<MeetupDto> mine(@AuthenticationPrincipal UUID me) {
        return meetups.mine(me);
    }

    @GetMapping("/{id}")
    public MeetupDto get(@AuthenticationPrincipal UUID me, @PathVariable UUID id) {
        return meetups.get(me, id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MeetupDto create(@AuthenticationPrincipal UUID me, @Valid @RequestBody MeetupRequest r) {
        return meetups.create(me, r);
    }

    @PostMapping("/{id}/attendance")
    public MeetupDto confirm(@AuthenticationPrincipal UUID me, @PathVariable UUID id) {
        return meetups.confirm(me, id);
    }

    @DeleteMapping("/{id}/attendance")
    public MeetupDto unconfirm(@AuthenticationPrincipal UUID me, @PathVariable UUID id) {
        return meetups.unconfirm(me, id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancel(@AuthenticationPrincipal UUID me, @PathVariable UUID id) {
        meetups.cancel(me, id);
    }
}
