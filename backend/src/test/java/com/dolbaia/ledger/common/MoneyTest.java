package com.dolbaia.ledger.common;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;

/** Port of money.test.ts; the account formulas are tested with the account package. */
class MoneyTest {

    @Test
    void convertsOnlyWhenAnExchangeRateIsAvailable() {
        assertThat(Money.convertToGel(new BigDecimal("100"), new BigDecimal("2.7"))).isEqualByComparingTo("270");
        assertThat(Money.convertToGel(new BigDecimal("100"), null)).isNull();
    }
}
