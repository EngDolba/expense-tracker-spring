package com.dolbaia.ledger.account;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface FinancialAccountRepository extends LedgerRepository<FinancialAccount> {

    @Query("select a from FinancialAccount a where a.archived = false order by a.name")
    List<FinancialAccount> findActive();

    default FinancialAccount require(UUID id) {
        return require(id, "account_not_found", "The account no longer exists.");
    }
}
