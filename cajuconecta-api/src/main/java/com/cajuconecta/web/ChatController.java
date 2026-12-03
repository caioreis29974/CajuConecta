package com.cajuconecta.web;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.service.ChatService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private final ChatService chat;

    public ChatController(ChatService chat) {
        this.chat = chat;
    }

    @GetMapping("/conversations")
    public List<ConversationDto> conversations(@AuthenticationPrincipal UUID me) {
        return chat.conversations(me);
    }

    @GetMapping("/{userId}/messages")
    public List<MessageDto> thread(@AuthenticationPrincipal UUID me, @PathVariable UUID userId) {
        return chat.thread(me, userId);
    }

    @PostMapping("/{userId}/messages")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageDto send(@AuthenticationPrincipal UUID me, @PathVariable UUID userId,
                           @Valid @RequestBody SendMessageRequest r) {
        return chat.send(me, userId, r.content());
    }
}
