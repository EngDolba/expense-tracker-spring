package com.dolbaia.ledger.expense;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;

import com.dolbaia.ledger.category.Category;
import com.dolbaia.ledger.common.BaseEntity;
import com.dolbaia.ledger.imports.ImportBatch;

/** A personal expense or income. Never touches an account balance or an obligation. */
@Entity
@Table(name = "expense_entry")
public class ExpenseEntry extends BaseEntity {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private ExpenseType type;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal amount;

    @Column(name = "entry_date", nullable = false)
    private LocalDate date;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    @Column(nullable = false)
    private String recipient = "";

    @Column(nullable = false)
    private String note = "";

    @ElementCollection
    @CollectionTable(name = "expense_entry_tag", joinColumns = @JoinColumn(name = "expense_entry_id"))
    @OrderColumn(name = "position")
    @Column(name = "tag", nullable = false)
    private List<String> tags = new ArrayList<>();

    @Column(name = "source_code")
    private String sourceCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "import_batch_id")
    private ImportBatch importBatch;

    @Column(name = "source_row")
    private Integer sourceRow;

    protected ExpenseEntry() {}

    /** Every entry is built here, whether typed in or committed from an import. */
    public ExpenseEntry(ExpenseType type, BigDecimal amount, LocalDate date, Category category, String recipient,
                        String note, List<String> tags, String sourceCode) {
        this.type = type;
        this.amount = amount;
        this.date = date;
        this.category = category;
        this.recipient = recipient;
        this.note = note;
        this.tags = new ArrayList<>(tags);
        this.sourceCode = sourceCode;
    }

    /** Records which import row the entry was committed from. */
    public void importedFrom(ImportBatch importBatch, int sourceRow) {
        this.importBatch = importBatch;
        this.sourceRow = sourceRow;
    }

    public ExpenseType getType() { return type; }
    public BigDecimal getAmount() { return amount; }
    public LocalDate getDate() { return date; }
    public Category getCategory() { return category; }
    public String getRecipient() { return recipient; }
    public String getNote() { return note; }
    public List<String> getTags() { return tags; }
    public String getSourceCode() { return sourceCode; }
    public ImportBatch getImportBatch() { return importBatch; }
    public Integer getSourceRow() { return sourceRow; }
}
