package com.dolbaia.ledger.fitness;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface ActiveWorkoutRepository extends LedgerRepository<ActiveWorkout> {

    Optional<ActiveWorkout> findByPlanDay_Id(UUID planDayId);

    @EntityGraph(attributePaths = {"planDay", "planDay.plan"})
    @Query("select a from ActiveWorkout a order by a.startedAt desc")
    List<ActiveWorkout> findAllLatestFirst();

    default ActiveWorkout require(UUID id) {
        return require(id, "workout_not_found", "This workout is no longer available.");
    }
}
