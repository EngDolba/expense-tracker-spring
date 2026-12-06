package com.dolbaia.ledger.fitness;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface ExerciseRepository extends LedgerRepository<Exercise> {

    @Query("select e from Exercise e where e.archived = false order by e.name")
    List<Exercise> findActive();

    Optional<Exercise> findByIdAndArchivedFalse(UUID id);

    default Exercise require(UUID id) {
        return require(id, "exercise_not_found", "That record is no longer available.");
    }
}
