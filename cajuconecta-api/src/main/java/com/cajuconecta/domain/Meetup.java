package com.cajuconecta.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.*;

@Entity
@Table(name = "meetups")
@Getter @Setter @NoArgsConstructor
public class Meetup {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private User creator;

    @ManyToOne(fetch = FetchType.LAZY)
    private CommunityGroup group;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false, length = 160)
    private String locationName;

    @Column(length = 80)
    private String city;

    private Double latitude;
    private Double longitude;

    @Column(nullable = false)
    private Instant startsAt;

    private Integer maxParticipants;

    @Column(nullable = false)
    private boolean cancelled = false;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();
}
