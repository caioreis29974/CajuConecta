package com.cajuconecta.repository;

import com.cajuconecta.domain.CommunityGroup;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface GroupRepository extends JpaRepository<CommunityGroup, UUID> {
    @Query("select g from CommunityGroup g where g.latitude between :minLat and :maxLat and g.longitude between :minLon and :maxLon")
    List<CommunityGroup> findNearby(@Param("minLat") double minLat, @Param("maxLat") double maxLat,
                                    @Param("minLon") double minLon, @Param("maxLon") double maxLon);

    List<CommunityGroup> findTop300ByCityIgnoreCaseOrderByCreatedAtDesc(String city);

    List<CommunityGroup> findTop300ByOrderByCreatedAtDesc();

    @Query("select g from CommunityGroup g join g.members m where m.id = :uid order by g.name")
    List<CommunityGroup> findByMember(@Param("uid") UUID uid);
}
