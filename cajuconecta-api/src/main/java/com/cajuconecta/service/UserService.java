package com.cajuconecta.service;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.domain.Interest;
import com.cajuconecta.domain.User;
import com.cajuconecta.repository.InterestRepository;
import com.cajuconecta.repository.RefreshTokenRepository;
import com.cajuconecta.repository.ServicePostRepository;
import com.cajuconecta.repository.UserRepository;
import com.cajuconecta.web.ApiException;
import java.util.HashSet;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
    private final UserRepository users;
    private final InterestRepository interests;
    private final RefreshTokenRepository refreshTokens;
    private final ServicePostRepository posts;

    public UserService(UserRepository users, InterestRepository interests, RefreshTokenRepository refreshTokens,
                       ServicePostRepository posts) {
        this.users = users;
        this.interests = interests;
        this.refreshTokens = refreshTokens;
        this.posts = posts;
    }

    User require(UUID id) {
        return users.findById(id).filter(User::isEnabled)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Pessoa não encontrada."));
    }

    @Transactional(readOnly = true)
    public UserDto me(UUID id) {
        return Mappers.user(require(id));
    }

    @Transactional(readOnly = true)
    public PublicUserDto publicProfile(UUID id) {
        return Mappers.pub(require(id));
    }

    @Transactional
    public UserDto update(UUID id, UpdateProfileRequest r) {
        User u = require(id);
        u.setName(r.name().trim());
        u.setBio(r.bio() == null || r.bio().isBlank() ? null : r.bio().trim());
        u.setCity(r.city() == null || r.city().isBlank() ? null : r.city().trim());
        u.setNeighborhood(r.neighborhood() == null || r.neighborhood().isBlank() ? null : r.neighborhood().trim());
        u.setLatitude(r.latitude());
        u.setLongitude(r.longitude());
        return Mappers.user(u);
    }

    @Transactional
    public UserDto setInterests(UUID id, List<Long> ids) {
        User u = require(id);
        List<Interest> found = interests.findAllById(ids);
        u.setInterests(new HashSet<>(found));
        return Mappers.user(u);
    }

    @Transactional
    public void deleteAccount(UUID id) {
        User u = require(id);
        u.setEnabled(false);
        u.setName("Usuário removido");
        u.setEmail("removido-" + u.getId() + "@cajuconecta.invalid");
        u.setBio(null);
        u.setCity(null);
        u.setNeighborhood(null);
        u.setLatitude(null);
        u.setLongitude(null);
        u.getInterests().clear();
        posts.deactivateByAuthor(id);
        refreshTokens.revokeAllByUser(id);
    }
}
