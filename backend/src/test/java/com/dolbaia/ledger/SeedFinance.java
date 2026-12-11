package com.dolbaia.ledger;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;

import tools.jackson.databind.json.JsonMapper;

import com.dolbaia.ledger.budget.BudgetService;
import com.dolbaia.ledger.category.CategoryService;

/**
 * One-off: loads {@code dev-data/finance.json} (the XLDR categories and the
 * budgets) into the database at DATABASE_URL, then exits. It
 * refuses a database that already has categories, so it never duplicates or
 * overwrites the owner's own. Run from {@code backend/}:
 * {@code DATABASE_URL=… ./mvnw spring-boot:test-run -Dspring-boot.run.arguments=seed-finance}
 * (DevServer stays the test code's only main class, so test-run can find it).
 */
public final class SeedFinance {

    private SeedFinance() {}

    static void run() {
        if (System.getenv("SESSION_SECRET") == null && System.getenv("SESSION_SECRET_BASE64") == null) {
            // Nobody signs in here, but the session service still starts.
            System.setProperty("app.auth.session-secret", "seed-only-secret-never-used-for-sessions");
        }
        try (ConfigurableApplicationContext app = new SpringApplicationBuilder(LedgerApplication.class)
                .web(WebApplicationType.NONE)
                .run()) {
            int codes = seed(app.getBean(JsonMapper.class), app.getBean(CategoryService.class),
                    app.getBean(BudgetService.class));
            LoggerFactory.getLogger(SeedFinance.class).info("Loaded the categories of {} workbook codes, and the budgets", codes);
        }
    }

    /** Loads the finance seed into an empty ledger; returns how many workbook categories it holds. */
    static int seed(JsonMapper json, CategoryService categories, BudgetService budgets) {
        if (!categories.all().isEmpty()) {
            throw new IllegalStateException("This ledger already has categories; seeding would mix with them.");
        }
        DevData.Finance finance = DevData.readFinance(json);
        DevData.loadFinance(finance, categories, budgets);
        return finance.categories().size();
    }
}
