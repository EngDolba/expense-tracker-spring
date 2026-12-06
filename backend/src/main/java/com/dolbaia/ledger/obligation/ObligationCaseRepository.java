package com.dolbaia.ledger.obligation;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface ObligationCaseRepository extends LedgerRepository<ObligationCase> {

    @Query("select c from ObligationCase c where c.closed = false order by c.createdAt desc")
    List<ObligationCase> findOpen();

    default ObligationCase require(UUID id) {
        return require(id, "case_not_found", "The case no longer exists.");
    }
}
