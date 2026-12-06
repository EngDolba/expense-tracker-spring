package com.dolbaia.ledger.rule;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface CategorizationRuleRepository extends LedgerRepository<CategorizationRule> {

    @EntityGraph(attributePaths = "category")
    @Query("select r from CategorizationRule r order by r.priority desc, r.keyword")
    List<CategorizationRule> findAllOrdered();

    default CategorizationRule require(UUID id) {
        return require(id, "rule_not_found", "The rule no longer exists.");
    }
}
