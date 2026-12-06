package com.dolbaia.ledger.fitness;

import java.util.Optional;
import java.util.UUID;

import com.dolbaia.ledger.common.LedgerRepository;

public interface ExerciseVariationRepository extends LedgerRepository<ExerciseVariation> {

    long countByExercise_Id(UUID exerciseId);

    Optional<ExerciseVariation> findByIdAndExercise_IdAndArchivedFalse(UUID id, UUID exerciseId);

    default ExerciseVariation require(UUID id) {
        return require(id, "variation_not_found", "That record is no longer available.");
    }
}
