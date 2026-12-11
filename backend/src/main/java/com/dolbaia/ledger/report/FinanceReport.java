package com.dolbaia.ledger.report;

import java.time.LocalDate;
import java.util.List;

import com.dolbaia.ledger.budget.BudgetView;
import com.dolbaia.ledger.category.CategoryView;
import com.dolbaia.ledger.expense.ExpenseView;

/**
 * Everything the reports page charts for a date range: the expense and income
 * entries in it, the whole category tree to roll them up, and the budgets.
 * The page does the summing, so changing a filter needs no new request.
 */
public record FinanceReport(LocalDate from, LocalDate to, List<ExpenseView> entries, List<CategoryView> categories,
                            List<BudgetView> budgets) {}
