package com.cajuconecta.repository;

import com.cajuconecta.domain.Meetup;
import com.cajuconecta.domain.MeetupAttendance;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MeetupAttendanceRepository extends JpaRepository<MeetupAttendance, UUID> {
    boolean existsByMeetupIdAndUserId(UUID meetupId, UUID userId);

    Optional<MeetupAttendance> findByMeetupIdAndUserId(UUID meetupId, UUID userId);

    long countByMeetupId(UUID meetupId);

    @Query("select a.meetup from MeetupAttendance a where a.user.id = :uid and a.meetup.cancelled = false and a.meetup.startsAt >= :now order by a.meetup.startsAt asc")
    List<Meetup> findUpcomingByUser(@Param("uid") UUID uid, @Param("now") Instant now);
}
