package com.dolbaia.ledger.fitness;

import java.util.UUID;

import com.dolbaia.ledger.common.LedgerRepository;

public interface ActiveWorkoutSetRepository extends LedgerRepository<ActiveWorkoutSet> {

    default ActiveWorkoutSet require(UUID id) {
        return require(id, "set_not_found", "That set is no longer in this workout.");
    }
}
