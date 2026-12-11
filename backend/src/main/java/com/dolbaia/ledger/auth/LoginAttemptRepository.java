package com.dolbaia.ledger.auth;

import java.time.Instant;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

public interface LoginAttemptRepository extends JpaRepository<LoginAttempt, UUID> {

    long countByUsernameAndSucceededFalseAndAttemptedAtAfter(String username, Instant since);

    long countByIpAddressAndSucceededFalseAndAttemptedAtAfter(String ipAddress, Instant since);

    long countByDeviceIdAndSucceededFalseAndAttemptedAtAfter(UUID deviceId, Instant since);

    /** Runs on every attempt; login_attempt_attempted_at_idx (V2) keeps it to the expired rows. */
    @Transactional
    @Modifying
    @Query("delete from LoginAttempt a where a.attemptedAt < :cutoff")
    int deleteOlderThan(Instant cutoff);
}
