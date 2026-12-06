package com.dolbaia.ledger.fitness;

import java.util.UUID;

import com.dolbaia.ledger.common.LedgerRepository;

public interface ActiveWorkoutExerciseRepository extends LedgerRepository<ActiveWorkoutExercise> {

    default ActiveWorkoutExercise require(UUID id) {
        return require(id, "exercise_not_in_workout", "That exercise is no longer in this workout.");
    }
}
