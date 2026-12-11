package com.dolbaia.ledger;

import java.io.IOException;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;

import tools.jackson.databind.json.JsonMapper;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.dolbaia.ledger.budget.BudgetService;
import com.dolbaia.ledger.category.CategoryService;
import com.dolbaia.ledger.fitness.ExerciseLibraryService;
import com.dolbaia.ledger.fitness.WorkoutPlanService;
import com.dolbaia.ledger.imports.ImportService;

/**
 * Local development without installing PostgreSQL: starts an embedded one and
 * the app against it on 127.0.0.1:8080. Run with `./mvnw spring-boot:test-run`, then
 * `pnpm dev` in ../frontend. Sign in as dev / dev unless APP_USERNAME is set.
 * PostgreSQL gets a free port of its own each run, so a server left behind by
 * an earlier run is never silently reused. Data is lost on exit, except what
 * {@link DevData} loads into every new database for the dev account.
 */
public final class DevServer {

    private DevServer() {}

    public static void main(String[] args) throws IOException {
        if (args.length == 1 && args[0].equals("seed-finance")) {
            SeedFinance.run();
            return;
        }
        EmbeddedPostgres postgres = EmbeddedPostgres.builder().start();
        Runtime.getRuntime().addShutdownHook(new Thread(() -> {
            try {
                postgres.close();
            } catch (IOException ignored) {
                // exiting anyway
            }
        }));

        System.setProperty("spring.datasource.url", postgres.getJdbcUrl("postgres", "postgres"));
        System.setProperty("spring.datasource.username", "postgres");
        System.setProperty("spring.datasource.password", "");
        // APP_USERNAME / APP_PASSWORD_HASH / SESSION_SECRET from the environment win (the e2e tests set them).
        boolean devAccount = System.getenv("APP_USERNAME") == null;
        if (devAccount) {
            setDefault("app.auth.username", "dev");
            setDefault("app.auth.password-hash", new BCryptPasswordEncoder().encode("dev"));
        }
        if (System.getenv("SESSION_SECRET") == null) {
            setDefault("app.auth.session-secret", "development-only-session-secret-0123456789");
        }
        setDefault("app.auth.secure-cookie", "false");
        listenLocallyUnlessSet();
        ConfigurableApplicationContext app = SpringApplication.run(LedgerApplication.class, args);
        // Only the dev account gets the starting data: the e2e tests start from empty ledgers.
        if (devAccount) {
            JsonMapper json = app.getBean(JsonMapper.class);
            DevData.loadFitness(DevData.readFitness(json),
                    app.getBean(ExerciseLibraryService.class), app.getBean(WorkoutPlanService.class));
            DevData.loadFinance(DevData.readFinance(json),
                    app.getBean(CategoryService.class), app.getBean(BudgetService.class));
            ImportService.BatchSummary imported = DevData.loadWorkbook(DevData.LOCAL_WORKBOOK,
                    app.getBean(ImportService.class));
            Logger log = LoggerFactory.getLogger(DevServer.class);
            if (imported == null) {
                log.info("No {} to import: the ledger starts without entries", DevData.LOCAL_WORKBOOK);
            } else {
                log.info("Imported {} entries from {}", imported.totalRows(), DevData.LOCAL_WORKBOOK);
            }
        }
    }

    /**
     * Only this machine can reach the dev server: its dev / dev login and its
     * session secret are published in this file. SERVER_ADDRESS=0.0.0.0 (or
     * -Dserver.address) opens it to the network on purpose.
     */
    static void listenLocallyUnlessSet() {
        if (System.getenv("SERVER_ADDRESS") == null) setDefault("server.address", "127.0.0.1");
    }

    private static void setDefault(String key, String value) {
        if (System.getProperty(key) == null) System.setProperty(key, value);
    }
}
