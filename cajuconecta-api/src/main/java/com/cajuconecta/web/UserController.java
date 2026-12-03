package com.cajuconecta.web;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.service.UserService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService users;

    public UserController(UserService users) {
        this.users = users;
    }

    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal UUID me) {
        return users.me(me);
    }

    @PutMapping("/me")
    public UserDto update(@AuthenticationPrincipal UUID me, @Valid @RequestBody UpdateProfileRequest r) {
        return users.update(me, r);
    }

    @PutMapping("/me/interests")
    public UserDto interests(@AuthenticationPrincipal UUID me, @Valid @RequestBody InterestIdsRequest r) {
        return users.setInterests(me, r.interestIds());
    }

    @DeleteMapping("/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal UUID me) {
        users.deleteAccount(me);
    }

    @GetMapping("/{id}")
    public PublicUserDto profile(@PathVariable UUID id) {
        return users.publicProfile(id);
    }
}
