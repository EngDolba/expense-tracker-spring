package com.dolbaia.ledger.imports;

import static com.dolbaia.ledger.imports.WorkbookColumns.AMOUNT;
import static com.dolbaia.ledger.imports.WorkbookColumns.CATEGORY;
import static com.dolbaia.ledger.imports.WorkbookColumns.CODE;
import static com.dolbaia.ledger.imports.WorkbookColumns.DATE;
import static com.dolbaia.ledger.imports.WorkbookColumns.SUBCATEGORY;
import static com.dolbaia.ledger.imports.WorkbookColumns.TOP;
import static com.dolbaia.ledger.imports.WorkbookColumns.column;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import com.dolbaia.ledger.category.CategoryTree;
import com.dolbaia.ledger.imports.WorkbookParser.CategoryMapping;

/** Finding the workbook's two sheets: the transactions, and the dictionary of category codes. */
final class WorkbookSheets {

    private WorkbookSheets() {}

    /** The first sheet with code, amount and date columns, trying one named ჩანაწერები or data first. */
    static Sheet transactionSheet(XSSFWorkbook workbook) {
        List<Sheet> candidates = new ArrayList<>();
        Sheet preferred = null;
        for (Sheet sheet : workbook) {
            String name = sheet.getSheetName().toLowerCase(CategoryTree.GEORGIAN);
            if (preferred == null && (name.equals("ჩანაწერები") || name.equals("data"))) preferred = sheet;
        }
        if (preferred != null) candidates.add(preferred);
        for (Sheet sheet : workbook) if (sheet != preferred) candidates.add(sheet);

        for (Sheet sheet : candidates) {
            if (WorkbookColumns.hasAll(sheet, CODE, AMOUNT, DATE)) return sheet;
        }
        throw new InvalidWorkbookException("No transaction sheet with code, amount, and date columns was found.");
    }

    /** The sheet named ლექსიკონი, else the first with code, top category and category columns. */
    static Optional<Sheet> dictionarySheet(XSSFWorkbook workbook) {
        for (Sheet sheet : workbook) {
            if (sheet.getSheetName().toLowerCase(CategoryTree.GEORGIAN).equals("ლექსიკონი")) return Optional.of(sheet);
        }
        for (Sheet sheet : workbook) {
            if (WorkbookColumns.hasAll(sheet, CODE, TOP, CATEGORY)) return Optional.of(sheet);
        }
        return Optional.empty();
    }

    /** Code to category path; a column without its header is where the XLDR layout has it (A-D). */
    static List<CategoryMapping> mappings(Sheet sheet) {
        List<String> headers = WorkbookColumns.headers(sheet);
        int code = Objects.requireNonNullElse(column(headers, CODE), 1);
        int top = Objects.requireNonNullElse(column(headers, TOP), 2);
        int category = Objects.requireNonNullElse(column(headers, CATEGORY), 3);
        int subcategory = Objects.requireNonNullElse(column(headers, SUBCATEGORY), 4);

        List<CategoryMapping> mappings = new ArrayList<>();
        for (Row row : sheet) {
            if (row.getRowNum() == 0) continue;
            String value = WorkbookCells.text(row, code);
            if (value.isEmpty()) continue;
            List<String> path = new ArrayList<>();
            for (int column : new int[] {top, category, subcategory}) {
                String part = WorkbookCells.text(row, column);
                if (!part.isEmpty() && !part.equals("0")) path.add(part);
            }
            if (!path.isEmpty()) mappings.add(new CategoryMapping(value, List.copyOf(path)));
        }
        return List.copyOf(mappings);
    }
}
