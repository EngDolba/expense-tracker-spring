package com.dolbaia.ledger.auth;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.Base64;
import java.util.Optional;
import java.util.UUID;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

/**
 * The `ledger-device` cookie: marks a browser the owner has signed in from.
 * Logins from such a browser are limited on their own, so strangers' failed
 * guesses, for the owner's username or from a shared address, cannot lock it
 * out. The value is a random device id and an HMAC over it and the username,
 * keyed from SESSION_SECRET but separately from the session token. It is not a
 * JWT and is sent only to the login route, so it can never pass as a session.
 */
@Component
public class DeviceCookies {

    public static final String NAME = "ledger-device";
    static final String PATH = "/api/auth/login";
    static final Duration LIFETIME = Duration.ofDays(365);

    private final SecretKeySpec key;
    private final AuthProperties properties;

    public DeviceCookies(AuthProperties properties) {
        String secret = properties.resolvedSessionSecret();
        if (secret == null || secret.length() < AuthProperties.MIN_SECRET_LENGTH) {
            throw new IllegalStateException(
                    "SESSION_SECRET must contain at least " + AuthProperties.MIN_SECRET_LENGTH + " characters.");
        }
        this.key = new SecretKeySpec(hmac(new SecretKeySpec(bytes(secret), "HmacSHA256"), "ledger-device-cookie"),
                "HmacSHA256");
        this.properties = properties;
    }

    /** The device id in a value this app issued for this username; empty for anything else. */
    public Optional<UUID> verify(String value, String username) {
        if (value == null || username == null) return Optional.empty();
        int dot = value.indexOf('.');
        if (dot < 0) return Optional.empty();
        UUID device;
        try {
            device = UUID.fromString(value.substring(0, dot));
        } catch (IllegalArgumentException malformed) {
            return Optional.empty();
        }
        boolean valid = MessageDigest.isEqual(bytes(signature(device, username)), bytes(value.substring(dot + 1)));
        return valid ? Optional.of(device) : Optional.empty();
    }

    public ResponseCookie issue(UUID device, String username) {
        return ResponseCookie.from(NAME, device + "." + signature(device, username))
                .httpOnly(true)
                .secure(properties.secureCookie())
                .sameSite("Strict")
                .path(PATH)
                .maxAge(LIFETIME)
                .build();
    }

    private String signature(UUID device, String username) {
        byte[] mac = hmac(key, "device:v1:" + device + ":" + username);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(mac);
    }

    private static byte[] hmac(SecretKeySpec key, String message) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(key);
            return mac.doFinal(bytes(message));
        } catch (GeneralSecurityException impossible) {
            throw new IllegalStateException(impossible);
        }
    }

    private static byte[] bytes(String value) {
        return value.getBytes(StandardCharsets.UTF_8);
    }
}
