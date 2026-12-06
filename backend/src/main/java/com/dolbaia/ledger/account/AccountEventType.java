package com.dolbaia.ledger.account;

import java.math.BigDecimal;

import com.dolbaia.ledger.common.Money;

public enum AccountEventType {
    INCREASE,
    DECREASE,
    TRANSFER_IN,
    TRANSFER_OUT,
    /** Signed: a reconciliation can move the balance either way. */
    ADJUSTMENT;

    /** What an event moves the balance by: positive types add, negative types subtract, ADJUSTMENT keeps its sign. */
    public BigDecimal impact(BigDecimal amount) {
        BigDecimal value = Money.orZero(amount);
        return switch (this) {
            case INCREASE, TRANSFER_IN -> value.abs();
            case DECREASE, TRANSFER_OUT -> value.abs().negate();
            case ADJUSTMENT -> value;
        };
    }
}
