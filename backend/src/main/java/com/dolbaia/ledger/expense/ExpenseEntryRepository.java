package com.dolbaia.ledger.expense;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;

import com.dolbaia.ledger.common.LedgerRepository;

public interface ExpenseEntryRepository extends LedgerRepository<ExpenseEntry> {

    @EntityGraph(attributePaths = "category")
    @Query("select e from ExpenseEntry e order by e.date desc, e.createdAt desc")
    List<ExpenseEntry> findLatest(Limit limit);

    @EntityGraph(attributePaths = "category")
    @Query("select e from ExpenseEntry e order by e.date, e.createdAt")
    List<ExpenseEntry> findAllChronological();

    /** Entries dated from {@code from} to {@code to}, both included, newest first. */
    @EntityGraph(attributePaths = "category")
    @Query("select e from ExpenseEntry e where e.date between :from and :to order by e.date desc, e.createdAt desc")
    List<ExpenseEntry> findBetween(LocalDate from, LocalDate to);

    default ExpenseEntry require(UUID id) {
        return require(id, "expense_not_found", "The entry no longer exists.");
    }
}
