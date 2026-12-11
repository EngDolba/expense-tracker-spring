package com.dolbaia.ledger.auth;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.function.BooleanSupplier;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.dolbaia.ledger.common.ApiException;

/**
 * Limits password guessing: within {@link #WINDOW}, at most
 * {@link #MAX_FAILURES_PER_USERNAME} failures for one username and
 * {@link #MAX_FAILURES_PER_IP} from one address. A browser the owner signed in
 * from before (a valid {@link DeviceCookies device cookie}) is limited only by
 * its own failures, so strangers cannot lock it out. Every attempt is logged
 * for alerting; attempts older than {@link #RETENTION} are pruned.
 *
 * <p>Once a limit is reached, attempts are refused before the password check.
 * Otherwise the check runs, its outcome is stored and committed, and only then
 * do the failures stored by <em>other</em> attempts decide whether the result
 * is revealed. Of any number of concurrent guesses, the k-th to commit sees at
 * least k-1 other failures, so no more than the limit learn their result, and
 * concurrent correct logins are never refused. A refused attempt is not kept.
 */
@Service
public class LoginRateLimiter {

    static final Duration WINDOW = Duration.ofMinutes(15);
    static final Duration RETENTION = Duration.ofDays(30);
    static final int MAX_FAILURES_PER_USERNAME = 5;
    static final int MAX_FAILURES_PER_IP = 20;
    static final int MAX_FAILURES_PER_DEVICE = 5;
    private static final int MAX_STORED_USERNAME = 200;

    private static final Logger log = LoggerFactory.getLogger(LoginRateLimiter.class);

    private final LoginAttemptRepository attempts;
    private final Clock clock;

    public LoginRateLimiter(LoginAttemptRepository attempts, Clock clock) {
        this.attempts = attempts;
        this.clock = clock;
    }

    /**
     * Runs the password check if this attempt is within the limits and returns
     * its result; throws 429 otherwise. Must be called outside a transaction,
     * so that each step commits on its own and no connection is held during
     * the check.
     */
    public boolean attempt(String username, String ipAddress, Optional<UUID> device,
                           BooleanSupplier passwordMatches) {
        Instant now = clock.instant();
        String stored = stored(username);
        Instant since = now.minus(WINDOW);
        if (limitReached(stored, ipAddress, device, since, 0)) refuse(username, ipAddress, device);

        boolean matches = passwordMatches.getAsBoolean();
        attempts.deleteOlderThan(now.minus(RETENTION));
        UUID id = attempts.save(new LoginAttempt(stored, ipAddress, device.orElse(null), matches, now)).getId();
        if (limitReached(stored, ipAddress, device, since, matches ? 0 : 1)) {
            attempts.deleteById(id);
            refuse(username, ipAddress, device);
        }

        if (matches) {
            log.info("Successful login: username={} ip={} knownDevice={}",
                    printable(username), ipAddress, device.isPresent());
        } else {
            log.warn("Failed login: username={} ip={} knownDevice={}",
                    printable(username), ipAddress, device.isPresent());
        }
        return matches;
    }

    /** Whether failures stored by other attempts ({@code own} is this attempt's stored failure, 0 or 1) reach a limit. */
    private boolean limitReached(String username, String ipAddress, Optional<UUID> device, Instant since, int own) {
        return device.isPresent()
                ? attempts.countByDeviceIdAndSucceededFalseAndAttemptedAtAfter(device.get(), since) - own
                        >= MAX_FAILURES_PER_DEVICE
                : attempts.countByUsernameAndSucceededFalseAndAttemptedAtAfter(username, since) - own
                        >= MAX_FAILURES_PER_USERNAME
                || attempts.countByIpAddressAndSucceededFalseAndAttemptedAtAfter(ipAddress, since) - own
                        >= MAX_FAILURES_PER_IP;
    }

    private static void refuse(String username, String ipAddress, Optional<UUID> device) {
        log.warn("Login blocked by rate limit: username={} ip={} knownDevice={}",
                printable(username), ipAddress, device.isPresent());
        throw ApiException.tooManyRequests("too_many_attempts",
                "Too many failed sign-in attempts. Try again in a few minutes.");
    }

    private static String stored(String username) {
        String value = username == null ? "" : username;
        return value.length() > MAX_STORED_USERNAME ? value.substring(0, MAX_STORED_USERNAME) : value;
    }

    /** Keeps attacker-chosen usernames from forging log lines. */
    private static String printable(String username) {
        return stored(username).replaceAll("[\\p{Cntrl}]", "?");
    }
}
