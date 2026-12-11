package com.dolbaia.ledger.migrate;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.datasource.SimpleDriverDataSource;

class MigrationRunnerTest {

    @Test
    void opensTheOldDatabaseReadOnly() {
        SimpleDriverDataSource source = MigrationRunner.readOnlySource("postgresql://reader:secret@db.example:5432/old");

        assertThat(source.getUrl()).isEqualTo("jdbc:postgresql://db.example:5432/old");
        assertThat(source.getUsername()).isEqualTo("reader");
        assertThat(source.getConnectionProperties()).containsEntry("readOnly", "true");
    }
}
