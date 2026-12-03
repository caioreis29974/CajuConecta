package com.cajuconecta.repository;

import com.cajuconecta.domain.Meetup;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MeetupRepository extends JpaRepository<Meetup, UUID> {
    @Query("select m from Meetup m where m.cancelled = false and m.startsAt >= :now order by m.startsAt asc")
    List<Meetup> findUpcoming(@Param("now") Instant now, Pageable pageable);

    @Query("select m from Meetup m where m.cancelled = false and m.startsAt >= :now and m.group.id = :gid order by m.startsAt asc")
    List<Meetup> findUpcomingByGroup(@Param("now") Instant now, @Param("gid") UUID gid, Pageable pageable);
}
