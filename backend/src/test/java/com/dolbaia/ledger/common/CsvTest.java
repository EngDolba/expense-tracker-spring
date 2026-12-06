package com.dolbaia.ledger.common;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.junit.jupiter.api.Test;

class CsvTest {

    @Test
    void writesABomCrlfBetweenRowsAndQuotesEveryCell() {
        byte[] csv = Csv.write(List.of(List.of("a", "b"), List.of("Say \"hi\"", "")));

        assertThat(new String(csv, StandardCharsets.UTF_8)).isEqualTo("\uFEFF\"a\",\"b\"\r\n\"Say \"\"hi\"\"\",\"\"");
    }
}
