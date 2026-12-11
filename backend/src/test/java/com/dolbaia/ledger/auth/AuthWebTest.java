package com.dolbaia.ledger.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Optional;
import java.util.UUID;
import java.util.function.BooleanSupplier;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.CannotGetJdbcConnectionException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.dolbaia.ledger.common.ApiException;
import com.dolbaia.ledger.support.Xsrf;
import com.dolbaia.ledger.common.HealthController;

/** The auth slice through the real security chain, with the database mocked out. */
@WebMvcTest(controllers = {AuthController.class, HealthController.class})
@Import({SecurityConfig.class, SessionTokenService.class, SessionCookies.class, DeviceCookies.class,
        CredentialVerifier.class, AuthWebTest.Config.class})
class AuthWebTest {

    static final String PASSWORD_HASH = new BCryptPasswordEncoder(4).encode("correct horse");

    /** Slices skip @ConfigurationPropertiesScan, so bind AuthProperties here. */
    @TestConfiguration
    @EnableConfigurationProperties(AuthProperties.class)
    static class Config {}

    @Autowired MockMvc mvc;
    @Autowired SessionTokenService tokens;
    @Autowired DeviceCookies devices;
    @MockitoBean LoginRateLimiter rateLimiter;
    @MockitoBean JdbcTemplate jdbc;

    @DynamicPropertySource
    static void auth(DynamicPropertyRegistry registry) {
        registry.add("app.auth.username", () -> "ledger-user");
        registry.add("app.auth.password-hash", () -> PASSWORD_HASH);
        registry.add("app.auth.session-secret", () -> "a-test-secret-that-is-longer-than-32-characters");
        registry.add("app.auth.secure-cookie", () -> "true");
    }

    /** The mocked limiter lets every attempt through to the real password check. */
    @BeforeEach
    void limiterChecksThePassword() {
        when(rateLimiter.attempt(anyString(), anyString(), any(), any()))
                .thenAnswer(call -> call.<BooleanSupplier>getArgument(3).getAsBoolean());
    }

    static String login(String username, String password) {
        return "{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}";
    }

    @Test
    void loginSetsTheSessionCookie() throws Exception {
        mvc.perform(post("/api/auth/login").with(Xsrf.token(mvc))
                        .contentType(MediaType.APPLICATION_JSON).content(login(" ledger-user ", "correct horse")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("ledger-user"))
                .andExpect(cookie().httpOnly(SessionCookies.NAME, true))
                .andExpect(cookie().secure(SessionCookies.NAME, true))
                .andExpect(cookie().sameSite(SessionCookies.NAME, "Lax"))
                .andExpect(cookie().maxAge(SessionCookies.NAME, 14 * 24 * 60 * 60))
                .andExpect(cookie().httpOnly(DeviceCookies.NAME, true))
                .andExpect(cookie().secure(DeviceCookies.NAME, true))
                .andExpect(cookie().sameSite(DeviceCookies.NAME, "Strict"))
                .andExpect(cookie().path(DeviceCookies.NAME, "/api/auth/login"))
                .andExpect(cookie().maxAge(DeviceCookies.NAME, 365 * 24 * 60 * 60));

        verify(rateLimiter).attempt(eq("ledger-user"), anyString(), eq(Optional.empty()), any());
    }

    @Test
    void aKnownDeviceIsPassedToTheLimiterAndKeepsItsId() throws Exception {
        UUID device = UUID.randomUUID();
        String value = devices.issue(device, "ledger-user").getValue();

        String renewed = mvc.perform(post("/api/auth/login").with(Xsrf.token(mvc))
                        .cookie(new Cookie(DeviceCookies.NAME, value))
                        .contentType(MediaType.APPLICATION_JSON).content(login("ledger-user", "correct horse")))
                .andExpect(status().isOk())
                .andReturn().getResponse().getCookie(DeviceCookies.NAME).getValue();

        verify(rateLimiter).attempt(eq("ledger-user"), anyString(), eq(Optional.of(device)), any());
        assertThat(renewed).isEqualTo(value);
    }

    @Test
    void aDeviceCookieOfAnotherUserOrTamperedWithIsIgnored() throws Exception {
        String value = devices.issue(UUID.randomUUID(), "someone-else").getValue();
        String tampered = devices.issue(UUID.randomUUID(), "ledger-user").getValue() + "x";

        for (String sent : new String[] {value, tampered, "not-a-device-cookie"}) {
            mvc.perform(post("/api/auth/login").with(Xsrf.token(mvc))
                            .cookie(new Cookie(DeviceCookies.NAME, sent))
                            .contentType(MediaType.APPLICATION_JSON).content(login("ledger-user", "wrong")))
                    .andExpect(status().isUnauthorized());
        }
        verify(rateLimiter, times(3))
                .attempt(eq("ledger-user"), anyString(), eq(Optional.empty()), any());
    }

    @Test
    void aDeviceCookieIsNotASession() throws Exception {
        String value = devices.issue(UUID.randomUUID(), "ledger-user").getValue();

        mvc.perform(get("/api/auth/me").cookie(new Cookie(SessionCookies.NAME, value)))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me").cookie(new Cookie(DeviceCookies.NAME, value)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void wrongPasswordIsRejectedAndRecorded() throws Exception {
        mvc.perform(post("/api/auth/login").with(Xsrf.token(mvc))
                        .contentType(MediaType.APPLICATION_JSON).content(login("ledger-user", "wrong")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("invalid_credentials"))
                .andExpect(cookie().doesNotExist(SessionCookies.NAME))
                .andExpect(cookie().doesNotExist(DeviceCookies.NAME));

        verify(rateLimiter).attempt(eq("ledger-user"), anyString(), eq(Optional.empty()), any());
    }

    @Test
    void rateLimitedLoginsAreRefused() throws Exception {
        doThrow(ApiException.tooManyRequests("too_many_attempts", "Slow down."))
                .when(rateLimiter).attempt(anyString(), anyString(), any(), any());

        mvc.perform(post("/api/auth/login").with(Xsrf.token(mvc))
                        .contentType(MediaType.APPLICATION_JSON).content(login("ledger-user", "correct horse")))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("too_many_attempts"))
                .andExpect(cookie().doesNotExist(SessionCookies.NAME));
    }

    @Test
    void blankFieldsFailValidation() throws Exception {
        mvc.perform(post("/api/auth/login").with(Xsrf.token(mvc))
                        .contentType(MediaType.APPLICATION_JSON).content(login("", "")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("validation_failed"))
                .andExpect(jsonPath("$.errors.username").exists());
    }

    @Test
    void loginWithoutCsrfTokenIsForbidden() throws Exception {
        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON).content(login("ledger-user", "correct horse")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("forbidden"))
                .andExpect(jsonPath("$.detail").value("The request was refused. Reload the page and try again."));
    }

    @Test
    void csrfEndpointIssuesTheXsrfCookie() throws Exception {
        mvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cookieName").value("XSRF-TOKEN"))
                .andExpect(jsonPath("$.headerName").value("X-XSRF-TOKEN"))
                .andExpect(cookie().exists("XSRF-TOKEN"));
    }

    @Test
    void apiNeedsASession() throws Exception {
        mvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("Content-Type", "application/problem+json"))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.detail").value("Sign in to continue."))
                .andExpect(jsonPath("$.code").value("unauthenticated"));
    }

    @Test
    void aValidCookieAuthenticates() throws Exception {
        mvc.perform(get("/api/auth/me").cookie(new Cookie(SessionCookies.NAME, tokens.create("ledger-user"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("ledger-user"));
    }

    @Test
    void aTamperedCookieDoesNot() throws Exception {
        mvc.perform(get("/api/auth/me").cookie(new Cookie(SessionCookies.NAME, tokens.create("ledger-user") + "x")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logoutClearsTheCookie() throws Exception {
        mvc.perform(post("/api/auth/logout").with(Xsrf.token(mvc)))
                .andExpect(status().isNoContent())
                .andExpect(cookie().maxAge(SessionCookies.NAME, 0));
    }

    @Test
    void responsesCarrySecurityHeaders() throws Exception {
        mvc.perform(get("/api/auth/csrf").secure(true))
                .andExpect(header().string("Content-Security-Policy", containsString("frame-ancestors 'none'")))
                .andExpect(header().string("Strict-Transport-Security", containsString("max-age=31536000")))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string("Referrer-Policy", "strict-origin-when-cross-origin"));
    }

    @Test
    void healthIsPublicAndReportsTheDatabase() throws Exception {
        when(jdbc.queryForObject("SELECT 1", Integer.class)).thenReturn(1);

        mvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"))
                .andExpect(jsonPath("$.database").value("connected"));
    }

    @Test
    void healthIs503WithoutTheDatabase() throws Exception {
        when(jdbc.queryForObject(any(String.class), eq(Integer.class)))
                .thenThrow(new CannotGetJdbcConnectionException("down"));

        mvc.perform(get("/api/health"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.status").value("degraded"))
                .andExpect(jsonPath("$.database").value("unavailable"));
    }
}
