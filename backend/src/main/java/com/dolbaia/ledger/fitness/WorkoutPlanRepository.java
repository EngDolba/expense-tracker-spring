package com.dolbaia.ledger.fitness;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface WorkoutPlanRepository extends LedgerRepository<WorkoutPlan> {

    @Query("select p from WorkoutPlan p where p.archived = false order by p.sortOrder, p.name")
    List<WorkoutPlan> findActive();

    default WorkoutPlan require(UUID id) {
        return require(id, "plan_not_found", "That record is no longer available.");
    }
}
