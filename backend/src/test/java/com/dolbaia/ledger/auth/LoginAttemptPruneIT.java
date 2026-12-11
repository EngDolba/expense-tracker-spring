package com.dolbaia.ledger.auth;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.ResultSet;
import java.sql.Statement;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.ConnectionCallback;

import com.dolbaia.ledger.support.DatabaseTest;

/** Pruning old login attempts must not read the whole table, however many attempts strangers have stored. */
class LoginAttemptPruneIT extends DatabaseTest {

    @Test
    void theRetentionPruneFindsOldRowsThroughAnIndexOnAttemptTime() {
        String plan = jdbc.execute((ConnectionCallback<String>) connection -> {
            try (Statement statement = connection.createStatement()) {
                // An empty table is always cheapest to scan; this asks which index the planner could use.
                statement.execute("set enable_seqscan = off");
                try (ResultSet rows = statement.executeQuery(
                        "explain delete from login_attempt where attempted_at < now() - interval '30 days'")) {
                    StringBuilder text = new StringBuilder();
                    while (rows.next()) text.append(rows.getString(1)).append('\n');
                    return text.toString();
                } finally {
                    statement.execute("reset enable_seqscan");
                }
            }
        });

        assertThat(plan).contains("login_attempt_attempted_at_idx");
    }
}
