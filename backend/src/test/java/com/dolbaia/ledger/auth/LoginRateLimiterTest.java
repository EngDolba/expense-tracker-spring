package com.dolbaia.ledger.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.function.BooleanSupplier;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.springframework.http.HttpStatus;

import com.dolbaia.ledger.common.ApiException;
import com.dolbaia.ledger.support.MutableClock;

class LoginRateLimiterTest {

    static final BooleanSupplier RIGHT = () -> true;
    static final BooleanSupplier WRONG = () -> false;
    static final BooleanSupplier NEVER_CHECKED = () -> {
        throw new AssertionError("the password must not be checked");
    };

    final Instant now = Instant.parse("2026-10-17T12:00:00Z");
    final LoginAttemptRepository attempts = mock(LoginAttemptRepository.class);
    final LoginRateLimiter limiter = new LoginRateLimiter(attempts, new MutableClock(now));
    final UUID rowId = UUID.fromString("00000000-0000-4000-8000-00000000000a");
    final UUID device = UUID.fromString("00000000-0000-4000-8000-000000000001");

    @BeforeEach
    void saveStoresTheRow() {
        when(attempts.save(any())).thenAnswer(call -> {
            LoginAttempt row = mock(LoginAttempt.class);
            when(row.getId()).thenReturn(rowId);
            return row;
        });
    }

    LoginAttempt saved() {
        ArgumentCaptor<LoginAttempt> row = ArgumentCaptor.forClass(LoginAttempt.class);
        verify(attempts).save(row.capture());
        return row.getValue();
    }

    @Test
    void checksThePasswordBelowTheLimits() {
        when(attempts.countByUsernameAndSucceededFalseAndAttemptedAtAfter(eq("owner"), any()))
                .thenReturn((long) LoginRateLimiter.MAX_FAILURES_PER_USERNAME - 1);
        when(attempts.countByIpAddressAndSucceededFalseAndAttemptedAtAfter(eq("10.0.0.1"), any()))
                .thenReturn((long) LoginRateLimiter.MAX_FAILURES_PER_IP - 1);

        assertThat(limiter.attempt("owner", "10.0.0.1", Optional.empty(), RIGHT)).isTrue();
        verify(attempts, times(2)).countByUsernameAndSucceededFalseAndAttemptedAtAfter(
                "owner", now.minus(LoginRateLimiter.WINDOW));
    }

    @Test
    void refusesBeforeThePasswordCheckOnceALimitIsReached() {
        when(attempts.countByUsernameAndSucceededFalseAndAttemptedAtAfter(eq("owner"), any()))
                .thenReturn((long) LoginRateLimiter.MAX_FAILURES_PER_USERNAME);

        assertThatThrownBy(() -> limiter.attempt("owner", "10.0.0.1", Optional.empty(), NEVER_CHECKED))
                .isInstanceOfSatisfying(ApiException.class, error -> {
                    assertThat(error.getStatus()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
                    assertThat(error.getCode()).isEqualTo("too_many_attempts");
                });
        verify(attempts, never()).save(any());
    }

    @Test
    void storesTheOutcomeBeforeTheFinalCount() {
        assertThat(limiter.attempt("owner", "10.0.0.1", Optional.empty(), WRONG)).isFalse();

        InOrder order = inOrder(attempts);
        order.verify(attempts).countByUsernameAndSucceededFalseAndAttemptedAtAfter(eq("owner"), any());
        order.verify(attempts).save(any());
        order.verify(attempts).countByUsernameAndSucceededFalseAndAttemptedAtAfter(eq("owner"), any());
        assertThat(saved().isSucceeded()).isFalse();
        assertThat(saved().getAttemptedAt()).isEqualTo(now);
        assertThat(saved().getDeviceId()).isNull();
    }

    @Test
    void aFailureDoesNotCountAgainstItself() {
        when(attempts.countByUsernameAndSucceededFalseAndAttemptedAtAfter(eq("owner"), any()))
                .thenReturn(4L, 5L);

        assertThat(limiter.attempt("owner", "10.0.0.1", Optional.empty(), WRONG)).isFalse();
    }

    /** Concurrent guesses: other failures were stored while this one was checked. */
    @Test
    void aGuessOverTheLimitOnceStoredIsRefusedAndForgotten() {
        when(attempts.countByUsernameAndSucceededFalseAndAttemptedAtAfter(eq("owner"), any()))
                .thenReturn(4L, 6L);

        assertThatThrownBy(() -> limiter.attempt("owner", "10.0.0.1", Optional.empty(), WRONG))
                .isInstanceOf(ApiException.class);
        verify(attempts).deleteById(rowId);
    }

    @Test
    void aRightPasswordIsStoredAsASuccessAndRefusedOnlyIfOthersReachedTheLimit() {
        when(attempts.countByUsernameAndSucceededFalseAndAttemptedAtAfter(eq("owner"), any()))
                .thenReturn(4L, 4L, 4L, 5L);

        assertThat(limiter.attempt("owner", "10.0.0.1", Optional.empty(), RIGHT)).isTrue();
        assertThat(saved().isSucceeded()).isTrue();
        assertThatThrownBy(() -> limiter.attempt("owner", "10.0.0.1", Optional.empty(), RIGHT))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void refusesAnAddressAtTheLimit() {
        when(attempts.countByIpAddressAndSucceededFalseAndAttemptedAtAfter(eq("10.0.0.1"), any()))
                .thenReturn((long) LoginRateLimiter.MAX_FAILURES_PER_IP);

        assertThatThrownBy(() -> limiter.attempt("someone-else", "10.0.0.1", Optional.empty(), NEVER_CHECKED))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void aKnownDeviceIsLimitedOnlyByItsOwnFailures() {
        when(attempts.countByUsernameAndSucceededFalseAndAttemptedAtAfter(anyString(), any())).thenReturn(1000L);
        when(attempts.countByIpAddressAndSucceededFalseAndAttemptedAtAfter(anyString(), any())).thenReturn(1000L);
        when(attempts.countByDeviceIdAndSucceededFalseAndAttemptedAtAfter(eq(device), any()))
                .thenReturn((long) LoginRateLimiter.MAX_FAILURES_PER_DEVICE - 1);

        assertThat(limiter.attempt("owner", "10.0.0.1", Optional.of(device), RIGHT)).isTrue();
        assertThat(saved().getDeviceId()).isEqualTo(device);
    }

    @Test
    void refusesAKnownDeviceAtItsOwnLimit() {
        when(attempts.countByDeviceIdAndSucceededFalseAndAttemptedAtAfter(eq(device), any()))
                .thenReturn((long) LoginRateLimiter.MAX_FAILURES_PER_DEVICE);

        assertThatThrownBy(() -> limiter.attempt("owner", "10.0.0.1", Optional.of(device), NEVER_CHECKED))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void prunesAttemptsPastTheRetention() {
        limiter.attempt("owner", "10.0.0.1", Optional.empty(), WRONG);

        verify(attempts).deleteOlderThan(now.minus(LoginRateLimiter.RETENTION));
    }

    @Test
    void truncatesOverlongUsernames() {
        limiter.attempt("x".repeat(500), "10.0.0.1", Optional.empty(), WRONG);

        assertThat(saved().getUsername()).hasSize(200);
    }
}
