package com.cajuconecta.service;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.config.AppProperties;
import com.cajuconecta.domain.Interest;
import com.cajuconecta.domain.RefreshToken;
import com.cajuconecta.domain.User;
import com.cajuconecta.repository.InterestRepository;
import com.cajuconecta.repository.RefreshTokenRepository;
import com.cajuconecta.repository.UserRepository;
import com.cajuconecta.security.JwtService;
import com.cajuconecta.util.Hashing;
import com.cajuconecta.web.ApiException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository users;
    private final InterestRepository interests;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final AppProperties props;
    private final String dummyHash;

    public AuthService(UserRepository users, InterestRepository interests, RefreshTokenRepository refreshTokens,
                       PasswordEncoder encoder, JwtService jwt, AppProperties props) {
        this.users = users;
        this.interests = interests;
        this.refreshTokens = refreshTokens;
        this.encoder = encoder;
        this.jwt = jwt;
        this.props = props;
        this.dummyHash = encoder.encode("senha-ficticia-para-tempo-constante");
    }

    @Transactional
    public AuthResponse register(RegisterRequest r) {
        if (Mappers.age(r.birthDate()) < props.minAge()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY,
                    "O CajuConecta é voltado para pessoas com " + props.minAge() + " anos ou mais.");
        }
        String email = r.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Este e-mail já está cadastrado.");
        }
        User u = new User();
        u.setName(r.name().trim());
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(r.password()));
        u.setBirthDate(r.birthDate());
        u.setCity(blankToNull(r.city()));
        u.setNeighborhood(blankToNull(r.neighborhood()));
        u.setLatitude(r.latitude());
        u.setLongitude(r.longitude());
        if (r.interestIds() != null && !r.interestIds().isEmpty()) {
            List<Interest> found = interests.findAllById(r.interestIds());
            u.setInterests(new HashSet<>(found));
        }
        users.save(u);
        return issue(u);
    }

    @Transactional
    public AuthResponse login(LoginRequest r) {
        User u = users.findByEmailIgnoreCase(r.email().trim()).filter(User::isEnabled).orElse(null);
        boolean ok = encoder.matches(r.password(), u == null ? dummyHash : u.getPasswordHash());
        if (u == null || !ok) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "E-mail ou senha incorretos.");
        }
        return issue(u);
    }

    @Transactional
    public AuthResponse refresh(String raw) {
        RefreshToken rt = refreshTokens.findByTokenHash(Hashing.sha256(raw))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Sessão expirada. Entre novamente."));
        if (rt.isRevoked() || rt.getExpiresAt().isBefore(Instant.now()) || !rt.getUser().isEnabled()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Sessão expirada. Entre novamente.");
        }
        rt.setRevoked(true);
        return issue(rt.getUser());
    }

    @Transactional
    public void logout(String raw) {
        refreshTokens.findByTokenHash(Hashing.sha256(raw)).ifPresent(t -> t.setRevoked(true));
    }

    private AuthResponse issue(User u) {
        String access = jwt.generateAccessToken(u.getId());
        String raw = Hashing.randomToken();
        RefreshToken rt = new RefreshToken();
        rt.setUser(u);
        rt.setTokenHash(Hashing.sha256(raw));
        rt.setExpiresAt(Instant.now().plus(props.jwt().refreshDays(), ChronoUnit.DAYS));
        refreshTokens.save(rt);
        return new AuthResponse(access, raw, props.jwt().accessMinutes() * 60, Mappers.user(u));
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
