package com.dolbaia.ledger.budget;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dolbaia.ledger.category.CategoryService;

/**
 * Monthly budgets. Setting one replaces the amount of the budget already kept
 * for that category; the unique indexes turn a concurrent duplicate into 409.
 */
@Service
public class BudgetService {

    private final BudgetRepository budgets;
    private final CategoryService categories;

    public BudgetService(BudgetRepository budgets, CategoryService categories) {
        this.budgets = budgets;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public List<BudgetView> all() {
        return budgets.findAllOrdered().stream().map(BudgetView::of).toList();
    }

    /** Sets the monthly amount for a category, or overall for null. */
    @Transactional
    public BudgetView set(UUID categoryId, BigDecimal monthlyAmount) {
        Budget budget = budgets.findFor(categoryId)
                .orElseGet(() -> new Budget(categories.findOptional(categoryId), monthlyAmount));
        budget.setMonthlyAmount(monthlyAmount);
        return BudgetView.of(budgets.save(budget));
    }

    @Transactional
    public void remove(UUID id) {
        budgets.delete(budgets.require(id));
    }
}
