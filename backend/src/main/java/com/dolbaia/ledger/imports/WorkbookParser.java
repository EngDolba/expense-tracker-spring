package com.dolbaia.ledger.imports;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import com.dolbaia.ledger.expense.ExpenseType;

/**
 * Reads the XLDR expense workbook (.xlsx/.xlsm). Port of the Next.js app's
 * src/lib/importer.ts. Macros are never executed and formulas never
 * evaluated: a formula contributes its cached value, or nothing, in which case
 * the category comes from the dictionary sheet by code. Amounts are signed in
 * the sheet: negative is an expense, positive income.
 */
public final class WorkbookParser {

    private WorkbookParser() {}

    public static final long MAX_FILE_BYTES = 10L * 1024 * 1024;

    public record CategoryMapping(String code, List<String> path) {}

    public record ParsedRow(int rowNumber, ExpenseType type, BigDecimal amount, String date,
                            List<String> categoryPath, String recipient, String note, List<String> tags,
                            String sourceCode, List<String> errors) {}

    public record Summary(int totalRows, int expenseRows, int incomeRows, int errorRows, int mappingCount) {

        static Summary of(List<ParsedRow> rows, int mappingCount) {
            return new Summary(
                    rows.size(),
                    (int) rows.stream().filter(row -> row.type() == ExpenseType.EXPENSE).count(),
                    (int) rows.stream().filter(row -> row.type() == ExpenseType.INCOME).count(),
                    (int) rows.stream().filter(row -> !row.errors().isEmpty()).count(),
                    mappingCount);
        }
    }

    public record ParsedWorkbook(String sourceSheet, List<ParsedRow> rows, List<CategoryMapping> mappings,
                                 Summary summary) {}

    public static ParsedWorkbook parse(byte[] bytes, String fileName) {
        if (bytes.length > MAX_FILE_BYTES) {
            throw new InvalidWorkbookException("The workbook exceeds the 10 MB upload limit.");
        }
        if (fileName == null || !fileName.toLowerCase(Locale.ROOT).matches(".*\\.(xlsx|xlsm)$")) {
            throw new InvalidWorkbookException("Only .xlsx and .xlsm workbooks are supported.");
        }

        try (XSSFWorkbook workbook = new XSSFWorkbook(new ByteArrayInputStream(bytes))) {
            return parse(workbook);
        } catch (IOException | RuntimeException exception) {
            if (exception instanceof InvalidWorkbookException invalid) throw invalid;
            throw new InvalidWorkbookException("The workbook could not be read.");
        }
    }

    private static ParsedWorkbook parse(XSSFWorkbook workbook) {
        Sheet sheet = WorkbookSheets.transactionSheet(workbook);
        List<CategoryMapping> mappings = WorkbookSheets.dictionarySheet(workbook)
                .map(WorkbookSheets::mappings)
                .orElse(List.of());
        Map<String, List<String>> pathByCode = new HashMap<>();
        for (CategoryMapping mapping : mappings) pathByCode.put(mapping.code(), mapping.path());

        TransactionColumns columns = TransactionColumns.of(sheet);
        List<ParsedRow> rows = new ArrayList<>();
        for (Row row : sheet) {
            if (row.getRowNum() == 0 || WorkbookCells.isBlank(row)) continue;
            columns.read(row, pathByCode).ifPresent(rows::add);
        }
        return new ParsedWorkbook(sheet.getSheetName(), List.copyOf(rows), mappings,
                Summary.of(rows, mappings.size()));
    }
}
