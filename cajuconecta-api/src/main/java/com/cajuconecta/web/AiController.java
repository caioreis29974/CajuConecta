package com.cajuconecta.web;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.service.AiService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {
    private final AiService ai;

    public AiController(AiService ai) {
        this.ai = ai;
    }

    @PostMapping("/assist")
    public AiReply assist(@AuthenticationPrincipal UUID me, @Valid @RequestBody AiAssistRequest r) {
        return ai.assist(me, r);
    }

    @PostMapping("/improve-description")
    public AiReply improve(@Valid @RequestBody AiImproveRequest r) {
        return ai.improve(r);
    }
}
