package com.dolbaia.ledger.report;

import static com.dolbaia.ledger.support.Api.body;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;

import com.dolbaia.ledger.support.Api;
import com.dolbaia.ledger.support.DatabaseTest;

class FinanceReportIT extends DatabaseTest {

    @Test
    void returnsTheRangesEntriesWithEveryCategoryAndBudget() throws Exception {
        Api api = api();
        String food = api.create("/api/categories", body("name", "Food"), "$.id");
        String old = api.create("/api/categories", body("name", "Old"), "$.id");
        api.post("/api/categories/" + old + "/archive").andExpect(status().isNoContent());
        api.post("/api/expenses", body("type", "EXPENSE", "amount", 1, "date", "2026-08-31", "categoryId", food));
        api.post("/api/expenses", body("type", "EXPENSE", "amount", 2, "date", "2026-09-01", "categoryId", food));
        api.post("/api/expenses", body("type", "INCOME", "amount", 3, "date", "2026-09-15"));
        api.post("/api/expenses", body("type", "EXPENSE", "amount", 4, "date", "2026-09-30", "note", "last day"));
        api.post("/api/expenses", body("type", "EXPENSE", "amount", 5, "date", "2026-10-01"));
        api.put("/api/budgets", body("categoryId", food, "monthlyAmount", 300));

        api.get("/api/reports/finance?from=2026-09-01&to=2026-09-30")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.from").value("2026-09-01"))
                .andExpect(jsonPath("$.entries", hasSize(3)))
                .andExpect(jsonPath("$.entries[0].amount").value(4))
                .andExpect(jsonPath("$.entries[0].note").value("last day"))
                .andExpect(jsonPath("$.entries[1].type").value("INCOME"))
                .andExpect(jsonPath("$.entries[2].categoryId").value(food))
                .andExpect(jsonPath("$.categories", hasSize(2)))
                .andExpect(jsonPath("$.categories[?(@.id == '" + old + "')].archived").value(true))
                .andExpect(jsonPath("$.budgets", hasSize(1)))
                .andExpect(jsonPath("$.budgets[0].categoryId").value(food));
    }

    @Test
    void refusesABackwardsOrMalformedRange() throws Exception {
        Api api = api();
        api.get("/api/reports/finance?from=2026-10-01&to=2026-09-30").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_range"));
        api.get("/api/reports/finance?from=2026-13-01&to=2026-12-31").andExpect(status().isBadRequest());
        api.get("/api/reports/finance?from=2026-09-01").andExpect(status().isBadRequest());
    }
}
