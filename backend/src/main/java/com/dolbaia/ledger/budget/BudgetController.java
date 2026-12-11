package com.dolbaia.ledger.budget;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.dolbaia.ledger.common.Ids;
import com.dolbaia.ledger.common.MoneyAmount;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    /** {@code categoryId} blank or "none" is the overall budget. */
    public record BudgetForm(String categoryId, @NotNull @Positive @MoneyAmount BigDecimal monthlyAmount) {}

    private final BudgetService service;

    public BudgetController(BudgetService service) {
        this.service = service;
    }

    @PutMapping
    BudgetView set(@Valid @RequestBody BudgetForm form) {
        return service.set(Ids.optional(form.categoryId()), form.monthlyAmount());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable UUID id) {
        service.remove(id);
    }
}
