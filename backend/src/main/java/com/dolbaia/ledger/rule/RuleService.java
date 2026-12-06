package com.dolbaia.ledger.rule;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.dolbaia.ledger.category.CategoryService;

/** Keyword rules; ExpenseService applies them to new expenses that have no category. */
@Service
public class RuleService {

    private final CategorizationRuleRepository rules;
    private final CategoryService categories;

    public RuleService(CategorizationRuleRepository rules, CategoryService categories) {
        this.rules = rules;
        this.categories = categories;
    }

    @Transactional
    public RuleView create(String keyword, UUID categoryId, List<String> tags, int priority) {
        return RuleView.of(rules.save(new CategorizationRule(keyword, categories.findOptional(categoryId), tags,
                priority)));
    }

    @Transactional
    public void delete(UUID id) {
        rules.delete(rules.require(id));
    }
}
