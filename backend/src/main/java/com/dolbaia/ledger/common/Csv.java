package com.dolbaia.ledger.common;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

/** CSV that Excel opens correctly: UTF-8 with a BOM, CRLF between rows, every cell quoted. */
public final class Csv {

    private Csv() {}

    public static byte[] write(List<List<String>> rows) {
        String body = rows.stream()
                .map(row -> row.stream().map(Csv::cell).collect(Collectors.joining(",")))
                .collect(Collectors.joining("\r\n"));
        return ("﻿" + body).getBytes(StandardCharsets.UTF_8);
    }

    /** Quoted, with quotes doubled. */
    static String cell(String value) {
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
}
