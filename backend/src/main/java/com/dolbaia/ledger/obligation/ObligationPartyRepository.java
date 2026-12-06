package com.dolbaia.ledger.obligation;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface ObligationPartyRepository extends LedgerRepository<ObligationParty> {

    @Query("select p from ObligationParty p where p.archived = false order by p.name")
    List<ObligationParty> findActive();

    default ObligationParty require(UUID id) {
        return require(id, "party_not_found", "The party no longer exists.");
    }
}
