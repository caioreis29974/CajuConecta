package com.cajuconecta.config;

import com.cajuconecta.domain.Interest;
import com.cajuconecta.repository.InterestRepository;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {
    private final InterestRepository interests;

    public DataSeeder(InterestRepository interests) {
        this.interests = interests;
    }

    @Override
    public void run(String... args) {
        if (interests.count() > 0) return;
        interests.saveAll(List.of(
                new Interest("Dominó", "⚫"), new Interest("Culinária", "🍲"), new Interest("Tricô", "🧶"),
                new Interest("Crochê", "🪡"), new Interest("Jardinagem", "🌿"), new Interest("Caminhada", "🚶"),
                new Interest("Dança", "💃"), new Interest("Forró", "🪗"), new Interest("Música", "🎵"),
                new Interest("Violão", "🎸"), new Interest("Artesanato", "🎨"), new Interest("Pintura", "🖌️"),
                new Interest("Leitura", "📚"), new Interest("Pescaria", "🎣"), new Interest("Futebol", "⚽"),
                new Interest("Hidroginástica", "🏊"), new Interest("Xadrez", "♟️"), new Interest("Bingo", "🔢"),
                new Interest("Fotografia", "📷"), new Interest("Costura", "🧵"), new Interest("Viagens", "🧳"),
                new Interest("Igreja e fé", "⛪"), new Interest("Tecnologia", "📱"),
                new Interest("Elétrica e reparos", "🔧"), new Interest("Teatro", "🎭"),
                new Interest("Cinema", "🎬"), new Interest("Voluntariado", "🤝"), new Interest("Cozinha regional", "🥘")
        ));
    }
}
