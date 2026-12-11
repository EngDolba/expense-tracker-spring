package com.dolbaia.ledger;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;

import com.dolbaia.ledger.imports.ImportService;
import com.dolbaia.ledger.imports.ImportStatus;
import com.dolbaia.ledger.imports.WorkbookParserTest;
import com.dolbaia.ledger.support.DatabaseTest;

class DevDataIT extends DatabaseTest {

    @Autowired
    ImportService imports;

    @TempDir
    Path folder;

    @Test
    void loadsTheOwnersWorkbookOnlyWhenOneIsThere() throws IOException {
        Path workbook = folder.resolve("ledger.xlsm");
        assertThat(DevData.loadWorkbook(workbook, imports)).isNull();
        assertThat(jdbc.queryForObject("select count(*) from import_batch", Integer.class)).isZero();

        Files.write(workbook, WorkbookParserTest.workbookFixture());
        ImportService.BatchSummary summary = DevData.loadWorkbook(workbook, imports);

        assertThat(summary.status()).isEqualTo(ImportStatus.COMMITTED);
        assertThat(summary.fileName()).isEqualTo("ledger.xlsm");
        assertThat(jdbc.queryForObject("select count(*) from expense_entry", Integer.class))
                .isEqualTo(summary.totalRows());
    }
}
