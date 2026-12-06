package com.dolbaia.ledger.imports;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeFormatterBuilder;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.DateUtil;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFCell;

/** Cell values the way the Next.js importer read them, looking through formulas to their cached results. */
final class WorkbookCells {

    private WorkbookCells() {}

    static Cell cell(Row row, int oneBasedColumn) {
        return row.getCell(oneBasedColumn - 1);
    }

    /** The text at a 1-based column; "" when the sheet has no such column. */
    static String text(Row row, Integer oneBasedColumn) {
        return oneBasedColumn == null ? "" : text(cell(row, oneBasedColumn));
    }

    static boolean isBlank(Row row) {
        for (Cell cell : row) if (!text(cell).isEmpty()) return false;
        return true;
    }

    /** The type the cell's value has, looking through a formula to its cached result. */
    private static CellType valueType(Cell cell) {
        if (cell == null) return CellType.BLANK;
        CellType type = cell.getCellType();
        if (type != CellType.FORMULA) return type;
        // A formula saved without a cached value (<v>) contributes nothing.
        if (cell instanceof XSSFCell xssf && !xssf.getCTCell().isSetV()) return CellType.BLANK;
        return cell.getCachedFormulaResultType();
    }

    private static boolean isDate(Cell cell) {
        return valueType(cell) == CellType.NUMERIC && DateUtil.isCellDateFormatted(cell);
    }

    static String text(Cell cell) {
        return switch (valueType(cell)) {
            case STRING -> cell.getStringCellValue().trim();
            case NUMERIC -> isDate(cell)
                    ? cell.getLocalDateTimeCellValue().toInstant(ZoneOffset.UTC).toString()
                    : jsNumber(cell.getNumericCellValue());
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            default -> "";
        };
    }

    /** Formats a double the way JavaScript's String(number) does for ordinary values: 3001, 2.5. */
    private static String jsNumber(double value) {
        if (value == Math.rint(value) && Math.abs(value) < 1e15) return String.valueOf((long) value);
        return BigDecimal.valueOf(value).stripTrailingZeros().toPlainString();
    }

    private static final Pattern NOT_NUMERIC = Pattern.compile("[^\\d.-]");

    /**
     * A numeric cell's value, or the cell's text with everything but digits,
     * dots and minus signs removed. Mirrors JavaScript's Number(): an empty
     * result is 0, an unparseable one null.
     */
    static BigDecimal numberValue(Cell cell) {
        if (valueType(cell) == CellType.NUMERIC && !isDate(cell)) {
            return BigDecimal.valueOf(cell.getNumericCellValue());
        }
        String stripped = NOT_NUMERIC.matcher(text(cell)).replaceAll("");
        if (stripped.isEmpty()) return BigDecimal.ZERO;
        try {
            return new BigDecimal(stripped.endsWith(".") ? stripped + "0" : stripped);
        } catch (NumberFormatException exception) {
            return null;
        }
    }

    private static final Pattern ISO_PREFIX = Pattern.compile("^(\\d{4})-(\\d{1,2})-(\\d{1,2})");
    private static final Pattern DAY_FIRST = Pattern.compile("^(\\d{1,2})[./](\\d{1,2})[./](\\d{2,4})$");
    private static final LocalDate EXCEL_EPOCH = LocalDate.of(1899, 12, 30);
    private static final List<DateTimeFormatter> FALLBACK_FORMATS = List.of(
            DateTimeFormatter.ISO_OFFSET_DATE_TIME,
            formatter("yyyy/M/d"),
            formatter("MMMM d, yyyy"),
            formatter("MMM d, yyyy"),
            formatter("d MMMM yyyy"),
            formatter("d MMM yyyy"),
            DateTimeFormatter.RFC_1123_DATE_TIME);

    private static DateTimeFormatter formatter(String pattern) {
        return new DateTimeFormatterBuilder().parseCaseInsensitive().appendPattern(pattern).toFormatter(Locale.ENGLISH);
    }

    /** An ISO yyyy-MM-dd date from a date cell, an Excel serial number or common text forms. */
    static String excelDate(Cell cell) {
        CellType type = valueType(cell);
        if (type == CellType.NUMERIC) {
            if (isDate(cell)) {
                LocalDateTime value = cell.getLocalDateTimeCellValue();
                return value == null ? null : value.toLocalDate().toString();
            }
            return EXCEL_EPOCH.plusDays(Math.round(cell.getNumericCellValue())).toString();
        }

        String raw = text(cell);
        Matcher match = ISO_PREFIX.matcher(raw);
        if (match.find()) {
            return isoDate(match.group(1), match.group(2), match.group(3));
        }
        match = DAY_FIRST.matcher(raw);
        if (match.matches()) {
            String year = match.group(3).length() == 2 ? "20" + match.group(3) : match.group(3);
            return isoDate(year, match.group(2), match.group(1));
        }
        for (DateTimeFormatter format : FALLBACK_FORMATS) {
            try {
                return LocalDate.from(format.parse(raw)).toString();
            } catch (DateTimeParseException ignored) {
                // try the next form
            } catch (RuntimeException ignored) {
                // a form without a full date
            }
        }
        return null;
    }

    /** Zero-padded as in the sheet; rejects impossible dates such as 31.02. */
    private static String isoDate(String year, String month, String day) {
        String value = year + "-" + pad(month) + "-" + pad(day);
        try {
            return LocalDate.parse(value).toString();
        } catch (DateTimeParseException exception) {
            return null;
        }
    }

    private static String pad(String value) {
        return value.length() == 1 ? "0" + value : value;
    }
}
