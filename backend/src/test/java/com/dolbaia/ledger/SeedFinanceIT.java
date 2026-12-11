package com.dolbaia.ledger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import tools.jackson.databind.json.JsonMapper;

import com.dolbaia.ledger.budget.BudgetService;
import com.dolbaia.ledger.category.CategoryService;
import com.dolbaia.ledger.support.DatabaseTest;

class SeedFinanceIT extends DatabaseTest {

    @Autowired
    JsonMapper json;

    @Autowired
    CategoryService categories;

    @Autowired
    BudgetService budgets;

    @Test
    void loadsTheXldrCategoriesOnceAndNeverIntoALedgerThatHasSome() {
        int codes = SeedFinance.seed(json, categories, budgets);

        assertThat(codes).isPositive();
        assertThat(jdbc.queryForObject("select count(*) from category_code", Integer.class)).isEqualTo(codes);
        assertThat(budgets.all()).isNotEmpty();
        assertThatThrownBy(() -> SeedFinance.seed(json, categories, budgets))
                .isInstanceOf(IllegalStateException.class);
        assertThat(jdbc.queryForObject("select count(*) from category_code", Integer.class)).isEqualTo(codes);
    }
}
