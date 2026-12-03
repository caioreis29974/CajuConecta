package com.cajuconecta.repository;

import com.cajuconecta.domain.ServicePost;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ServicePostRepository extends JpaRepository<ServicePost, UUID> {
    @Query("select s from ServicePost s where s.active = true and s.latitude between :minLat and :maxLat and s.longitude between :minLon and :maxLon")
    List<ServicePost> findNearby(@Param("minLat") double minLat, @Param("maxLat") double maxLat,
                                 @Param("minLon") double minLon, @Param("maxLon") double maxLon);

    List<ServicePost> findTop300ByActiveTrueAndCityIgnoreCaseOrderByCreatedAtDesc(String city);

    List<ServicePost> findTop300ByActiveTrueOrderByCreatedAtDesc();

    List<ServicePost> findByAuthorIdOrderByCreatedAtDesc(UUID authorId);

    @Modifying
    @Query("update ServicePost s set s.active = false where s.author.id = :uid")
    void deactivateByAuthor(@Param("uid") UUID uid);
}
