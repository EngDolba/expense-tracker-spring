package com.dolbaia.ledger.report;

import java.time.LocalDate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dolbaia.ledger.budget.BudgetService;
import com.dolbaia.ledger.category.CategoryService;
import com.dolbaia.ledger.common.ApiException;
import com.dolbaia.ledger.expense.ExpenseEntryRepository;
import com.dolbaia.ledger.expense.ExpenseView;

@Service
public class ReportService {

    private final ExpenseEntryRepository entries;
    private final CategoryService categories;
    private final BudgetService budgets;

    public ReportService(ExpenseEntryRepository entries, CategoryService categories, BudgetService budgets) {
        this.entries = entries;
        this.categories = categories;
        this.budgets = budgets;
    }

    @Transactional(readOnly = true)
    public FinanceReport finance(LocalDate from, LocalDate to) {
        if (from.isAfter(to)) {
            throw ApiException.badRequest("invalid_range", "The start date is after the end date.");
        }
        return new FinanceReport(from, to, entries.findBetween(from, to).stream().map(ExpenseView::of).toList(),
                categories.all(), budgets.all());
    }
}
