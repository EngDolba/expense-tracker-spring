package com.dolbaia.ledger.dashboard;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.dolbaia.ledger.dashboard.Dashboard.CategoryTotal;
import com.dolbaia.ledger.dashboard.Dashboard.TrendPoint;

/** The dashboard's SQL: one method per query, each returning typed rows. */
@Repository
class DashboardQueries {

    record ExpenseTotals(BigDecimal expenses, BigDecimal income, long count) {}

    record AccountBalance(UUID id, String name, String currency, BigDecimal balance) {}

    private final JdbcTemplate jdbc;

    DashboardQueries(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    ExpenseTotals expenseTotals() {
        return jdbc.queryForObject("""
                select coalesce(sum(amount) filter (where type = 'EXPENSE'), 0) as expenses,
                       coalesce(sum(amount) filter (where type <> 'EXPENSE'), 0) as income,
                       count(*) as n
                  from expense_entry
                """, (rs, index) -> new ExpenseTotals(rs.getBigDecimal("expenses"), rs.getBigDecimal("income"),
                rs.getLong("n")));
    }

    /** What every party still owes: outlays minus reimbursements. */
    BigDecimal outstanding() {
        return jdbc.queryForObject(
                "select coalesce(sum(case when type = 'OUTLAY' then abs(amount) else -abs(amount) end), 0)"
                        + " from obligation_entry", BigDecimal.class);
    }

    /** The latest GEL rate of each currency. */
    Map<String, BigDecimal> latestGelRates() {
        Map<String, BigDecimal> rates = new HashMap<>();
        jdbc.query("select distinct on (currency) currency, gel_rate from exchange_rate"
                        + " order by currency, rate_date desc",
                (java.sql.ResultSet rs) -> {
                    rates.put(rs.getString("currency"), rs.getBigDecimal("gel_rate"));
                });
        return rates;
    }

    /** Every account (archived too) with its balance: the opening balance plus its own events. */
    List<AccountBalance> accountBalances() {
        return jdbc.query("""
                select a.id, a.name, a.currency, a.opening_balance + coalesce(sum(case
                         when e.type in ('INCREASE', 'TRANSFER_IN') then abs(e.amount)
                         when e.type in ('DECREASE', 'TRANSFER_OUT') then -abs(e.amount)
                         else e.amount end), 0) as balance
                  from financial_account a
                  left join account_event e on e.account_id = a.id
                 group by a.id, a.name, a.currency, a.opening_balance
                 order by a.name
                """, (rs, index) -> new AccountBalance(rs.getObject("id", UUID.class), rs.getString("name"),
                rs.getString("currency"), rs.getBigDecimal("balance")));
    }

    /** Expense totals per category; uncategorised entries and income are left out. */
    Map<UUID, CategoryTotal> categoryTotals() {
        Map<UUID, CategoryTotal> totals = new LinkedHashMap<>();
        jdbc.query("select category_id, sum(amount) as total, count(*) as n from expense_entry"
                        + " where type = 'EXPENSE' and category_id is not null group by category_id",
                (java.sql.ResultSet rs) -> {
                    totals.put(rs.getObject("category_id", UUID.class),
                            new CategoryTotal(rs.getBigDecimal("total"), rs.getLong("n")));
                });
        return totals;
    }

    /** Expenses and income per month for the latest {@code months} months with entries, oldest first. */
    List<TrendPoint> trend(int months) {
        List<TrendPoint> trend = new ArrayList<>(jdbc.query("""
                select to_char(entry_date, 'YYYY-MM') as month,
                       coalesce(sum(amount) filter (where type = 'EXPENSE'), 0) as expenses,
                       coalesce(sum(amount) filter (where type = 'INCOME'), 0) as income
                  from expense_entry
                 group by 1
                 order by 1 desc
                 limit ?
                """, (rs, index) -> new TrendPoint(rs.getString("month"), rs.getBigDecimal("expenses"),
                rs.getBigDecimal("income")), months));
        Collections.reverse(trend);
        return trend;
    }
}
