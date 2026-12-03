package com.cajuconecta.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Entity
@Table(name = "meetup_attendances", uniqueConstraints = @UniqueConstraint(columnNames = {"meetup_id", "user_id"}))
@Getter @Setter @NoArgsConstructor
public class MeetupAttendance {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Meetup meetup;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private User user;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();
}
