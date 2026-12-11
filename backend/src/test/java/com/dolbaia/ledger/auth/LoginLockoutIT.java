package com.dolbaia.ledger.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import jakarta.servlet.http.Cookie;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import com.dolbaia.ledger.support.DatabaseTest;
import com.dolbaia.ledger.support.Xsrf;

/** The login rate limit on the real database: it holds under concurrency, and strangers cannot use it against the owner. */
class LoginLockoutIT extends DatabaseTest {

    MockHttpServletResponse login(String username, String password, String remoteAddr, Cookie... cookies)
            throws Exception {
        return login(Xsrf.token(mvc), username, password, remoteAddr, cookies);
    }

    MockHttpServletResponse login(RequestPostProcessor xsrf, String username, String password, String remoteAddr,
                                  Cookie... cookies) throws Exception {
        MockHttpServletRequestBuilder request = post("/api/auth/login")
                .with(request1 -> {
                    request1.setRemoteAddr(remoteAddr);
                    return request1;
                })
                .with(xsrf)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}");
        Cookie[] sent = Arrays.stream(cookies).filter(Objects::nonNull).toArray(Cookie[]::new);
        if (sent.length > 0) request.cookie(sent);
        return mvc.perform(request).andReturn().getResponse();
    }

    int failuresFor(String username) {
        return jdbc.queryForObject("select count(*) from login_attempt where username = ? and not succeeded",
                Integer.class, username);
    }

    @Test
    void concurrentGuessesCannotGetPastTheLimit() throws Exception {
        // A wrong username costs a full cost-12 bcrypt check, so all the guesses are in flight together.
        int guesses = 20;
        RequestPostProcessor xsrf = Xsrf.token(mvc);
        ExecutorService pool = Executors.newFixedThreadPool(guesses);
        CountDownLatch start = new CountDownLatch(1);
        List<Future<Integer>> statuses = new ArrayList<>();
        for (int i = 0; i < guesses; i++) {
            String address = "203.0.113." + (i + 1);
            statuses.add(pool.submit(() -> {
                start.await();
                return login(xsrf, "intruder", "guess", address).getStatus();
            }));
        }
        start.countDown();
        List<Integer> results = new ArrayList<>();
        for (Future<Integer> status : statuses) results.add(status.get());
        pool.shutdown();

        assertThat(results.stream().filter(status -> status == 401).count())
                .as("guesses checked, of %s", results)
                .isLessThanOrEqualTo(LoginRateLimiter.MAX_FAILURES_PER_USERNAME);
        assertThat(results).allMatch(status -> status == 401 || status == 429);
        assertThat(failuresFor("intruder")).isLessThanOrEqualTo(LoginRateLimiter.MAX_FAILURES_PER_USERNAME);
    }

    @Test
    void concurrentCorrectLoginsAllSignIn() throws Exception {
        // The e2e suite signs in from several browsers at once; none of them is a guess.
        int logins = 10;
        RequestPostProcessor xsrf = Xsrf.token(mvc);
        ExecutorService pool = Executors.newFixedThreadPool(logins);
        CountDownLatch start = new CountDownLatch(1);
        List<Future<Integer>> statuses = new ArrayList<>();
        for (int i = 0; i < logins; i++) {
            statuses.add(pool.submit(() -> {
                start.await();
                return login(xsrf, USERNAME, PASSWORD, "127.0.0.1").getStatus();
            }));
        }
        start.countDown();
        List<Integer> results = new ArrayList<>();
        for (Future<Integer> status : statuses) results.add(status.get());
        pool.shutdown();

        assertThat(results).allMatch(status -> status == 200);
    }

    @Test
    void strangersWhoKnowTheUsernameCannotLockTheOwnerOutOfABrowserTheyUsedBefore() throws Exception {
        Cookie device = login(USERNAME, PASSWORD, "198.51.100.2").getCookie(DeviceCookies.NAME);

        for (int attempt = 0; attempt < 5; attempt++) {
            assertThat(login(USERNAME, "wrong", "203.0.113.1").getStatus()).isEqualTo(401);
        }
        // Locked for everyone else, even with the right password.
        assertThat(login(USERNAME, PASSWORD, "203.0.113.1").getStatus()).isEqualTo(429);

        MockHttpServletResponse owner = login(USERNAME, PASSWORD, "198.51.100.2", device);
        assertThat(owner.getStatus()).isEqualTo(200);
        assertThat(owner.getCookie(SessionCookies.NAME)).isNotNull();
    }

    @Test
    void strangersSharingTheOwnersAddressCannotLockTheOwnerOut() throws Exception {
        String shared = "192.0.2.10";
        Cookie device = login(USERNAME, PASSWORD, shared).getCookie(DeviceCookies.NAME);

        for (int attempt = 0; attempt < LoginRateLimiter.MAX_FAILURES_PER_IP; attempt++) {
            assertThat(login("someone-" + attempt, "wrong", shared).getStatus()).isEqualTo(401);
        }
        assertThat(login("someone-else", "wrong", shared).getStatus()).isEqualTo(429);

        assertThat(login(USERNAME, PASSWORD, shared, device).getStatus()).isEqualTo(200);
    }

    @Test
    void aKnownBrowserIsLimitedByItsOwnFailuresWithoutBlockingAnother() throws Exception {
        Cookie phone = login(USERNAME, PASSWORD, "198.51.100.2").getCookie(DeviceCookies.NAME);
        Cookie laptop = login(USERNAME, PASSWORD, "198.51.100.3").getCookie(DeviceCookies.NAME);
        assertThat(phone.getValue()).isNotEqualTo(laptop.getValue());

        for (int attempt = 0; attempt < LoginRateLimiter.MAX_FAILURES_PER_DEVICE; attempt++) {
            assertThat(login(USERNAME, "wrong", "198.51.100.2", phone).getStatus()).isEqualTo(401);
        }
        assertThat(login(USERNAME, PASSWORD, "198.51.100.2", phone).getStatus()).isEqualTo(429);
        assertThat(login(USERNAME, PASSWORD, "198.51.100.3", laptop).getStatus()).isEqualTo(200);
    }

    @Test
    void aTamperedDeviceCookieCountsAsAStranger() throws Exception {
        Cookie device = login(USERNAME, PASSWORD, "198.51.100.2").getCookie(DeviceCookies.NAME);
        Cookie tampered = new Cookie(DeviceCookies.NAME, device.getValue().replace('-', '0'));

        for (int attempt = 0; attempt < LoginRateLimiter.MAX_FAILURES_PER_USERNAME; attempt++) {
            assertThat(login(USERNAME, "wrong", "203.0.113.1").getStatus()).isEqualTo(401);
        }
        assertThat(login(USERNAME, PASSWORD, "203.0.113.1", tampered).getStatus()).isEqualTo(429);
    }
}
