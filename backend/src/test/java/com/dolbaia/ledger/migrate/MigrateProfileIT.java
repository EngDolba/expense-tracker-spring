package com.dolbaia.ledger.migrate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;

import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.core.NestedExceptionUtils;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;

import com.dolbaia.ledger.LedgerApplication;

/**
 * The migrate profile runs without a web server. Every web-only bean must stay
 * out of it, or the one-off copy dies before it reads a single row.
 */
class MigrateProfileIT {

    @Test
    void startsWithoutAWebServerAndGetsAsFarAsAskingForTheSource() throws Exception {
        try (EmbeddedPostgres postgres = EmbeddedPostgres.builder().start()) {
            Throwable failure = catchThrowable(() -> new SpringApplicationBuilder(LedgerApplication.class)
                    .profiles("migrate")
                    .properties(
                            "spring.datasource.url=" + postgres.getJdbcUrl("postgres", "postgres"),
                            "spring.datasource.username=postgres",
                            "spring.datasource.password=",
                            "SOURCE_DATABASE_URL=")
                    .run()
                    .close());

            assertThat(NestedExceptionUtils.getMostSpecificCause(failure))
                    .isInstanceOf(IllegalStateException.class)
                    .hasMessage("Set SOURCE_DATABASE_URL to the old database.");
        }
    }
}
