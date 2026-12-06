package com.dolbaia.ledger.common;

import java.math.BigDecimal;

/**
 * Money arithmetic every ledger shares, in exact decimals. The formulas of
 * one ledger live with it (an account's balance in the account package).
 */
public final class Money {

    private Money() {}

    /** The GEL value of a balance, or null when no exchange rate is known. */
    public static BigDecimal convertToGel(BigDecimal balance, BigDecimal gelRate) {
        if (gelRate == null) return null;
        return orZero(balance).multiply(gelRate);
    }

    public static BigDecimal orZero(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}
