package com.dolbaia.ledger.fitness;

import java.util.UUID;

import com.dolbaia.ledger.common.LedgerRepository;

public interface WorkoutPlanDayRepository extends LedgerRepository<WorkoutPlanDay> {

    long countByPlan_Id(UUID planId);

    default WorkoutPlanDay require(UUID id) {
        return require(id, "plan_day_not_found", "Workout session was not found.");
    }
}
