package com.dolbaia.ledger.dashboard;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.dolbaia.ledger.category.CategoryView;

/**
 * The overview. Each figure comes from its own ledger alone; they are shown
 * side by side, never added together (except the GEL value of accounts).
 */
public record Dashboard(BigDecimal expenseTotal, BigDecimal incomeTotal, long expenseCount,
                        BigDecimal outstanding, List<AccountSummary> accountSummaries,
                        BigDecimal accountGelTotal, List<String> missingRates, List<CategoryView> categories,
                        Map<UUID, CategoryTotal> categoryTotals, List<TrendPoint> trend) {

    /** {@code gelValue} is null when the currency has no exchange rate yet. */
    public record AccountSummary(UUID id, String name, String currency, BigDecimal balance, BigDecimal gelValue) {}

    public record CategoryTotal(BigDecimal amount, long count) {}

    public record TrendPoint(String month, BigDecimal expenses, BigDecimal income) {}
}
