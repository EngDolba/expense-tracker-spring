package com.dolbaia.ledger.fitness;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface PlanExerciseRepository extends LedgerRepository<PlanExercise> {

    @Query("select s from PlanExercise s where s.planDay.id = :planDayId order by s.sortOrder")
    List<PlanExercise> findForDay(UUID planDayId);

    @Query("select coalesce(max(s.sortOrder), -1) from PlanExercise s where s.planDay.id = :planDayId")
    int maxOrder(UUID planDayId);

    default PlanExercise require(UUID id) {
        return require(id, "slot_not_found", "That exercise is no longer in this session.");
    }
}
