package com.dolbaia.ledger.export;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dolbaia.ledger.account.AccountEvent;
import com.dolbaia.ledger.account.AccountEventRepository;
import com.dolbaia.ledger.expense.ExpenseEntry;
import com.dolbaia.ledger.expense.ExpenseEntryRepository;

/** The rows of the CSV downloads, oldest first, each list headed by its column names. */
@Service
public class ExportService {

    private final ExpenseEntryRepository expenses;
    private final AccountEventRepository events;

    public ExportService(ExpenseEntryRepository expenses, AccountEventRepository events) {
        this.expenses = expenses;
        this.events = events;
    }

    @Transactional(readOnly = true)
    public List<List<String>> expenseRows() {
        List<List<String>> rows = new ArrayList<>();
        rows.add(List.of("type", "amount", "date", "category", "recipient", "note", "tags", "source_code"));
        for (ExpenseEntry entry : expenses.findAllChronological()) {
            rows.add(List.of(entry.getType().name(), entry.getAmount().toPlainString(), entry.getDate().toString(),
                    entry.getCategory() == null ? "" : entry.getCategory().getName(), entry.getRecipient(),
                    entry.getNote(), String.join(", ", entry.getTags()), Objects.toString(entry.getSourceCode(), "")));
        }
        return rows;
    }

    @Transactional(readOnly = true)
    public List<List<String>> accountRows() {
        List<List<String>> rows = new ArrayList<>();
        rows.add(List.of("date", "account", "currency", "type", "amount", "counterparty", "note", "transfer_group"));
        for (AccountEvent event : events.findAllChronological()) {
            rows.add(List.of(event.getDate().toString(), event.getAccount().getName(),
                    event.getAccount().getCurrency(), event.getType().name(), event.getAmount().toPlainString(),
                    event.getCounterpartyAccount() == null ? "" : event.getCounterpartyAccount().getName(),
                    event.getNote(), Objects.toString(event.getTransferGroupId(), "")));
        }
        return rows;
    }
}
