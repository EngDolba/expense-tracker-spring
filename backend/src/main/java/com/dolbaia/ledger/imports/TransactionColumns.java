package com.dolbaia.ledger.imports;

import static com.dolbaia.ledger.imports.WorkbookColumns.column;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;

import com.dolbaia.ledger.expense.ExpenseType;
import com.dolbaia.ledger.imports.WorkbookParser.ParsedRow;

/** Where the transaction sheet keeps each field (null: no such column), and reading one row with it. */
record TransactionColumns(int code, Integer top, Integer category, Integer subcategory, int amount, Integer note,
                          int date, Integer recipient, Integer special) {

    static TransactionColumns of(Sheet sheet) {
        List<String> headers = WorkbookColumns.headers(sheet);
        Integer code = column(headers, WorkbookColumns.CODE);
        Integer amount = column(headers, WorkbookColumns.AMOUNT);
        Integer date = column(headers, WorkbookColumns.DATE);
        if (code == null || amount == null || date == null) {
            throw new InvalidWorkbookException("The transaction sheet is missing required columns.");
        }
        return new TransactionColumns(code, column(headers, WorkbookColumns.TOP),
                column(headers, WorkbookColumns.CATEGORY), column(headers, WorkbookColumns.SUBCATEGORY), amount,
                column(headers, WorkbookColumns.NOTE), date, column(headers, WorkbookColumns.RECIPIENT),
                column(headers, WorkbookColumns.SPECIAL));
    }

    /**
     * The row as a transaction, with the problems that block committing it.
     * The category path comes from the row itself, else from the dictionary by
     * code. Empty when the row has no amount, code, note or date at all.
     */
    Optional<ParsedRow> read(Row row, Map<String, List<String>> pathByCode) {
        BigDecimal rawAmount = WorkbookCells.numberValue(WorkbookCells.cell(row, amount));
        String sourceCode = WorkbookCells.text(row, code);
        String parsedDate = WorkbookCells.excelDate(WorkbookCells.cell(row, date));
        List<String> directPath = new ArrayList<>();
        for (Integer column : Arrays.asList(top, category, subcategory)) {
            String part = WorkbookCells.text(row, column);
            if (!part.isEmpty() && !part.equals("0")) directPath.add(part);
        }
        List<String> categoryPath = !directPath.isEmpty()
                ? directPath
                : pathByCode.getOrDefault(sourceCode, List.of());

        List<String> errors = new ArrayList<>();
        if (rawAmount == null || rawAmount.signum() == 0) errors.add("Amount must be non-zero.");
        if (parsedDate == null) errors.add("Date could not be parsed.");
        if (categoryPath.isEmpty()) {
            errors.add("Unknown category code: " + (sourceCode.isEmpty() ? "(blank)" : sourceCode) + ".");
        }

        if (rawAmount == null && sourceCode.isEmpty() && WorkbookCells.text(row, note == null ? 1 : note).isEmpty()
                && parsedDate == null) {
            return Optional.empty();
        }

        BigDecimal signed = rawAmount == null ? BigDecimal.ZERO : rawAmount;
        List<String> tags = Arrays.stream(WorkbookCells.text(row, special).split(","))
                .map(String::trim)
                .filter(tag -> !tag.isEmpty())
                .toList();
        return Optional.of(new ParsedRow(
                row.getRowNum() + 1,
                signed.signum() < 0 ? ExpenseType.EXPENSE : ExpenseType.INCOME,
                signed.abs(),
                parsedDate == null ? "" : parsedDate,
                List.copyOf(categoryPath),
                WorkbookCells.text(row, recipient),
                WorkbookCells.text(row, note),
                tags,
                sourceCode,
                List.copyOf(errors)));
    }
}
