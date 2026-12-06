package com.dolbaia.ledger.imports;

import java.util.ArrayList;
import java.util.List;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;

import com.dolbaia.ledger.category.CategoryTree;

/** Columns found by their header text in row 1, in Georgian or English. Columns are 1-based. */
final class WorkbookColumns {

    private WorkbookColumns() {}

    static final List<String> CODE = List.of("კოდი", "code");
    static final List<String> TOP = List.of("ზეკატეგორია", "top category", "super category");
    static final List<String> CATEGORY = List.of("კატეგორია", "category");
    static final List<String> SUBCATEGORY = List.of("ქვეკატეგორია", "subcategory", "sub category");
    static final List<String> AMOUNT = List.of("რაოდენობა", "თანხა", "amount");
    static final List<String> NOTE = List.of("შენიშვნა", "note", "description");
    static final List<String> DATE = List.of("თარიღი", "date");
    static final List<String> RECIPIENT = List.of("მიმღები", "recipient", "merchant", "payee");
    static final List<String> SPECIAL = List.of("სპეცკატეგორია", "სპეც. კატეგორია", "special category", "tags");

    /** Normalised header texts of row 1, at least nine columns wide. */
    static List<String> headers(Sheet sheet) {
        Row first = sheet.getRow(0);
        int width = Math.max(first == null ? 0 : Math.max(first.getLastCellNum(), 0), 9);
        List<String> headers = new ArrayList<>(width);
        for (int index = 0; index < width; index++) {
            Cell cell = first == null ? null : first.getCell(index);
            headers.add(WorkbookCells.text(cell).toLowerCase(CategoryTree.GEORGIAN).replaceAll("\\s+", " "));
        }
        return headers;
    }

    /** The column whose header is one of {@code names}, or null. */
    static Integer column(List<String> headers, List<String> names) {
        for (int index = 0; index < headers.size(); index++) {
            for (String name : names) {
                if (headers.get(index).equals(name.toLowerCase(CategoryTree.GEORGIAN))) return index + 1;
            }
        }
        return null;
    }

    /** Whether the sheet has a column for each of the three header lists. */
    static boolean hasAll(Sheet sheet, List<String> first, List<String> second, List<String> third) {
        List<String> headers = headers(sheet);
        return column(headers, first) != null && column(headers, second) != null && column(headers, third) != null;
    }
}
