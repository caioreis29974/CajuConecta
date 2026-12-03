package com.cajuconecta.service;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.domain.Message;
import com.cajuconecta.domain.User;
import com.cajuconecta.repository.MessageRepository;
import com.cajuconecta.web.ApiException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChatService {
    private final MessageRepository messages;
    private final UserService userService;

    public ChatService(MessageRepository messages, UserService userService) {
        this.messages = messages;
        this.userService = userService;
    }

    private MessageDto dto(Message m, UUID meId) {
        return new MessageDto(m.getId(), m.getSender().getId(), m.getRecipient().getId(), m.getContent(),
                m.getCreatedAt(), m.getSender().getId().equals(meId));
    }

    @Transactional(readOnly = true)
    public List<ConversationDto> conversations(UUID meId) {
        List<Message> all = messages.findAllInvolving(meId, PageRequest.of(0, 500));
        Map<UUID, Message> last = new LinkedHashMap<>();
        for (Message m : all) {
            UUID other = m.getSender().getId().equals(meId) ? m.getRecipient().getId() : m.getSender().getId();
            last.putIfAbsent(other, m);
        }
        List<ConversationDto> out = new ArrayList<>();
        for (Map.Entry<UUID, Message> e : last.entrySet()) {
            Message m = e.getValue();
            User other = m.getSender().getId().equals(meId) ? m.getRecipient() : m.getSender();
            if (!other.isEnabled()) continue;
            long unread = messages.countByRecipientIdAndSenderIdAndReadAtIsNull(meId, other.getId());
            out.add(new ConversationDto(Mappers.pub(other), m.getContent(), m.getCreatedAt(),
                    m.getSender().getId().equals(meId), unread));
        }
        return out;
    }

    @Transactional
    public List<MessageDto> thread(UUID meId, UUID otherId) {
        userService.require(otherId);
        messages.markRead(meId, otherId, Instant.now());
        List<Message> list = new ArrayList<>(messages.thread(meId, otherId, PageRequest.of(0, 100)));
        Collections.reverse(list);
        return list.stream().map(m -> dto(m, meId)).toList();
    }

    @Transactional
    public MessageDto send(UUID meId, UUID otherId, String content) {
        if (meId.equals(otherId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Você não pode enviar mensagem para si mesmo.");
        }
        User me = userService.require(meId);
        User other = userService.require(otherId);
        String text = content.trim();
        if (text.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Escreva uma mensagem.");
        }
        Message m = new Message();
        m.setSender(me);
        m.setRecipient(other);
        m.setContent(text);
        messages.save(m);
        return dto(m, meId);
    }
}
