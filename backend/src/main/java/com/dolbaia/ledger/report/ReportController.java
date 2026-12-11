package com.dolbaia.ledger.report;

import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.format.annotation.DateTimeFormat.ISO;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ReportController {

    private final ReportService service;

    public ReportController(ReportService service) {
        this.service = service;
    }

    /** Dates are ISO (2026-12-31); both ends are included. */
    @GetMapping("/api/reports/finance")
    FinanceReport finance(@RequestParam @DateTimeFormat(iso = ISO.DATE) LocalDate from,
                          @RequestParam @DateTimeFormat(iso = ISO.DATE) LocalDate to) {
        return service.finance(from, to);
    }
}
