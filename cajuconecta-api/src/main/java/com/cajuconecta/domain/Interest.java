package com.cajuconecta.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "interests")
@Getter @Setter @NoArgsConstructor
public class Interest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String name;

    @Column(length = 16)
    private String emoji;

    public Interest(String name, String emoji) {
        this.name = name;
        this.emoji = emoji;
    }
}
