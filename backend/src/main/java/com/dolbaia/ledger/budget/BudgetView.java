package com.dolbaia.ledger.budget;

import java.math.BigDecimal;
import java.util.UUID;

/** A budget as the reports page sees it; {@code categoryId} is null for the overall one. */
public record BudgetView(UUID id, UUID categoryId, BigDecimal monthlyAmount) {

    static BudgetView of(Budget budget) {
        return new BudgetView(budget.getId(),
                budget.getCategory() == null ? null : budget.getCategory().getId(), budget.getMonthlyAmount());
    }
}
