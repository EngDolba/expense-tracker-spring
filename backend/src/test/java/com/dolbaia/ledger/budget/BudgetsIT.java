package com.dolbaia.ledger.budget;

import static com.dolbaia.ledger.support.Api.body;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;

import com.dolbaia.ledger.support.Api;
import com.dolbaia.ledger.support.DatabaseTest;

class BudgetsIT extends DatabaseTest {

    @Test
    void keepsOneBudgetPerCategoryAndOneOverall() throws Exception {
        Api api = api();
        String food = api.create("/api/categories", body("name", "Food"), "$.id");

        String overall = api.read(api.put("/api/budgets", body("categoryId", "none", "monthlyAmount", 800))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categoryId").doesNotExist())
                .andExpect(jsonPath("$.monthlyAmount").value(800)), "$.id");
        String foodBudget = api.read(api.put("/api/budgets", body("categoryId", food, "monthlyAmount", 300))
                .andExpect(jsonPath("$.categoryId").value(food)), "$.id");

        // Setting again changes the amount of the same budget.
        api.put("/api/budgets", body("monthlyAmount", "850.50"))
                .andExpect(jsonPath("$.id").value(overall))
                .andExpect(jsonPath("$.monthlyAmount").value(850.5));
        api.put("/api/budgets", body("categoryId", food, "monthlyAmount", 250))
                .andExpect(jsonPath("$.id").value(foodBudget));
        assertThat(jdbc.queryForObject("select count(*) from budget", Integer.class)).isEqualTo(2);

        api.delete("/api/budgets/" + foodBudget).andExpect(status().isNoContent());
        api.delete("/api/budgets/" + foodBudget).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("budget_not_found"));
        assertThat(jdbc.queryForObject("select count(*) from budget", Integer.class)).isEqualTo(1);
    }

    @Test
    void refusesAmountsThatAreNotPositiveAndUnknownCategories() throws Exception {
        Api api = api();
        api.put("/api/budgets", body("monthlyAmount", 0)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("validation_failed"));
        api.put("/api/budgets", body("monthlyAmount", -5)).andExpect(status().isBadRequest());
        api.put("/api/budgets", body("monthlyAmount", "1.234")).andExpect(status().isBadRequest());
        api.put("/api/budgets", body("categoryId", "6f1c1f0e-0000-4000-8000-000000000000", "monthlyAmount", 10))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("category_not_found"));
    }

    @Test
    void theDatabaseAllowsOnlyOneOverallBudget() {
        jdbc.update("insert into budget (id, monthly_amount) values (gen_random_uuid(), 1)");
        assertThatThrownBy(() ->
                        jdbc.update("insert into budget (id, monthly_amount) values (gen_random_uuid(), 2)"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}
