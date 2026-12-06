package com.dolbaia.ledger.dashboard;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dolbaia.ledger.category.CategoryService;
import com.dolbaia.ledger.common.Money;
import com.dolbaia.ledger.dashboard.Dashboard.AccountSummary;
import com.dolbaia.ledger.dashboard.DashboardQueries.ExpenseTotals;

/** Puts the dashboard together from its queries; accounts are valued in GEL at each currency's latest rate. */
@Service
public class DashboardService {

    static final int TREND_MONTHS = 12;

    private final DashboardQueries queries;
    private final CategoryService categories;

    public DashboardService(DashboardQueries queries, CategoryService categories) {
        this.queries = queries;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public Dashboard dashboard() {
        ExpenseTotals totals = queries.expenseTotals();
        BigDecimal outstanding = queries.outstanding();

        Map<String, BigDecimal> rates = queries.latestGelRates();
        List<AccountSummary> accounts = queries.accountBalances().stream()
                .map(account -> new AccountSummary(account.id(), account.name(), account.currency(),
                        account.balance(), Money.convertToGel(account.balance(),
                        account.currency().equals("GEL") ? BigDecimal.ONE : rates.get(account.currency()))))
                .toList();
        BigDecimal gelTotal = accounts.stream()
                .map(account -> Money.orZero(account.gelValue()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        List<String> missingRates = accounts.stream()
                .filter(account -> account.gelValue() == null)
                .map(AccountSummary::currency)
                .toList();

        return new Dashboard(totals.expenses(), totals.income(), totals.count(), outstanding, accounts, gelTotal,
                missingRates, categories.active(), queries.categoryTotals(), queries.trend(TREND_MONTHS));
    }
}
