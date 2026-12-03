package com.cajuconecta.repository;

import com.cajuconecta.domain.Message;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MessageRepository extends JpaRepository<Message, UUID> {
    @Query("select m from Message m where (m.sender.id = :a and m.recipient.id = :b) or (m.sender.id = :b and m.recipient.id = :a) order by m.createdAt desc")
    List<Message> thread(@Param("a") UUID a, @Param("b") UUID b, Pageable pageable);

    @Query("select m from Message m where m.sender.id = :me or m.recipient.id = :me order by m.createdAt desc")
    List<Message> findAllInvolving(@Param("me") UUID me, Pageable pageable);

    long countByRecipientIdAndSenderIdAndReadAtIsNull(UUID recipientId, UUID senderId);

    @Modifying(clearAutomatically = true)
    @Query("update Message m set m.readAt = :now where m.recipient.id = :me and m.sender.id = :other and m.readAt is null")
    void markRead(@Param("me") UUID me, @Param("other") UUID other, @Param("now") Instant now);
}
