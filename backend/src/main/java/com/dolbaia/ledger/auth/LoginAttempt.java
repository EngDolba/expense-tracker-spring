package com.dolbaia.ledger.auth;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "login_attempt")
public class LoginAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String username;

    @Column(name = "ip_address", nullable = false, length = 64)
    private String ipAddress;

    /** The ledger-device cookie's id when the attempt came from a browser the owner signed in from. */
    @Column(name = "device_id")
    private UUID deviceId;

    @Column(nullable = false)
    private boolean succeeded;

    @Column(name = "attempted_at", nullable = false)
    private Instant attemptedAt;

    protected LoginAttempt() {}

    public LoginAttempt(String username, String ipAddress, UUID deviceId, boolean succeeded, Instant attemptedAt) {
        this.username = username;
        this.ipAddress = ipAddress;
        this.deviceId = deviceId;
        this.succeeded = succeeded;
        this.attemptedAt = attemptedAt;
    }

    public UUID getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getIpAddress() {
        return ipAddress;
    }

    public UUID getDeviceId() {
        return deviceId;
    }

    public boolean isSucceeded() {
        return succeeded;
    }

    public Instant getAttemptedAt() {
        return attemptedAt;
    }
}
