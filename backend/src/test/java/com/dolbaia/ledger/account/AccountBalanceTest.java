package com.dolbaia.ledger.account;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.Test;

/** Port of money.test.ts "isolated ledger calculations", account part. */
class AccountBalanceTest {

    static final LocalDate DAY = LocalDate.of(2026, 10, 1);

    static BigDecimal balance(String opening, Object... typesAndAmounts) {
        FinancialAccount account = new FinancialAccount("A", "", "GEL", new BigDecimal(opening));
        List<AccountEvent> events = new ArrayList<>();
        for (int index = 0; index < typesAndAmounts.length; index += 2) {
            events.add(new AccountEvent(account, (AccountEventType) typesAndAmounts[index],
                    new BigDecimal((String) typesAndAmounts[index + 1]), DAY, ""));
        }
        return AccountService.balance(account, events);
    }

    @Test
    void calculatesAccountBalancesFromOpeningBalanceAndEvents() {
        assertThat(balance("100",
                AccountEventType.INCREASE, "20",
                AccountEventType.DECREASE, "5",
                AccountEventType.TRANSFER_OUT, "15",
                AccountEventType.ADJUSTMENT, "-2"))
                .isEqualByComparingTo("98");
    }

    @Test
    void signedTypesIgnoreTheSignTheyWereStoredWith() {
        assertThat(AccountEventType.DECREASE.impact(new BigDecimal("-5"))).isEqualByComparingTo("-5");
        assertThat(AccountEventType.TRANSFER_IN.impact(new BigDecimal("-5"))).isEqualByComparingTo("5");
    }

    @Test
    void staysExactWhereFloatingPointWouldDrift() {
        assertThat(balance("0.10", AccountEventType.INCREASE, "0.20")).isEqualByComparingTo("0.30");
    }
}
