package com.dolbaia.ledger.fitness;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface WorkoutSessionRepository extends JpaRepository<WorkoutSession, UUID> {

    @EntityGraph(attributePaths = {"planDay", "planDay.plan"})
    @Query("select s from WorkoutSession s order by s.completedAt desc")
    List<WorkoutSession> findLatest(Limit limit);
}
