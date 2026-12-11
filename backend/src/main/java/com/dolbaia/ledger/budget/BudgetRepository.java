package com.dolbaia.ledger.budget;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface BudgetRepository extends LedgerRepository<Budget> {

    @Query("select b from Budget b order by b.createdAt")
    List<Budget> findAllOrdered();

    Optional<Budget> findByCategoryIsNull();

    Optional<Budget> findByCategory_Id(UUID categoryId);

    /** The budget for a category, or the overall one for null. */
    default Optional<Budget> findFor(UUID categoryId) {
        return categoryId == null ? findByCategoryIsNull() : findByCategory_Id(categoryId);
    }

    default Budget require(UUID id) {
        return require(id, "budget_not_found", "The budget no longer exists.");
    }
}
