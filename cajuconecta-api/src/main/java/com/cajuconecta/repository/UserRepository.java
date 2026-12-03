package com.cajuconecta.repository;

import com.cajuconecta.domain.User;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    @Query("select u from User u where u.enabled = true and u.id <> :me and u.latitude between :minLat and :maxLat and u.longitude between :minLon and :maxLon")
    List<User> findNearby(@Param("me") UUID me, @Param("minLat") double minLat, @Param("maxLat") double maxLat,
                          @Param("minLon") double minLon, @Param("maxLon") double maxLon);

    List<User> findTop300ByEnabledTrueAndIdNotAndCityIgnoreCaseOrderByCreatedAtDesc(UUID me, String city);

    List<User> findTop300ByEnabledTrueAndIdNotOrderByCreatedAtDesc(UUID me);
}
