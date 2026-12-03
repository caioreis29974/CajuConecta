package com.cajuconecta.service;

import static com.cajuconecta.dto.Dto.*;

import com.cajuconecta.domain.Interest;
import com.cajuconecta.domain.User;
import java.time.LocalDate;
import java.time.Period;
import java.util.Comparator;
import java.util.Collection;
import java.util.List;

public final class Mappers {
    private Mappers() {}

    public static int age(LocalDate d) {
        return d == null ? 0 : Period.between(d, LocalDate.now()).getYears();
    }

    public static InterestDto interest(Interest i) {
        return new InterestDto(i.getId(), i.getName(), i.getEmoji());
    }

    public static List<InterestDto> interests(Collection<Interest> list) {
        return list.stream().sorted(Comparator.comparing(Interest::getName)).map(Mappers::interest).toList();
    }

    public static UserDto user(User u) {
        return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getBirthDate(), age(u.getBirthDate()), u.getCity(),
                u.getNeighborhood(), u.getLatitude(), u.getLongitude(), u.getBio(), interests(u.getInterests()));
    }

    public static PublicUserDto pub(User u) {
        return new PublicUserDto(u.getId(), u.getName(), age(u.getBirthDate()), u.getCity(), u.getNeighborhood(),
                u.getBio(), interests(u.getInterests()));
    }
}
