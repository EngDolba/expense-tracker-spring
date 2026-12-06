package com.dolbaia.ledger.export;

import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.dolbaia.ledger.common.Csv;

/** CSV downloads of the expense register and every account movement, for Excel. */
@RestController
public class ExportController {

    private final ExportService exports;
    private final Clock clock;

    public ExportController(ExportService exports, Clock clock) {
        this.exports = exports;
        this.clock = clock;
    }

    @GetMapping("/api/exports/expenses")
    ResponseEntity<byte[]> expenses() {
        return csv("expenses", exports.expenseRows());
    }

    @GetMapping("/api/exports/accounts")
    ResponseEntity<byte[]> accounts() {
        return csv("accounts", exports.accountRows());
    }

    private ResponseEntity<byte[]> csv(String name, List<List<String>> rows) {
        String fileName = name + "-" + LocalDate.now(clock) + ".csv";
        return ResponseEntity.ok()
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(fileName).build().toString())
                .body(Csv.write(rows));
    }
}
