package com.dolbaia.ledger.budget;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import com.dolbaia.ledger.category.Category;
import com.dolbaia.ledger.common.BaseEntity;

/** A monthly spending limit for a category's whole branch, or for all spending when it has no category. */
@Entity
@Table(name = "budget")
public class Budget extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    @Column(name = "monthly_amount", nullable = false, precision = 18, scale = 2)
    private BigDecimal monthlyAmount;

    protected Budget() {}

    public Budget(Category category, BigDecimal monthlyAmount) {
        this.category = category;
        this.monthlyAmount = monthlyAmount;
    }

    public Category getCategory() { return category; }
    public BigDecimal getMonthlyAmount() { return monthlyAmount; }
    public void setMonthlyAmount(BigDecimal monthlyAmount) { this.monthlyAmount = monthlyAmount; }
}
