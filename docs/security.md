# Security rules

What protects this app, what each part must keep doing, and how to check a
change. These rules come from two security audits run with the
[cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill)
(December 2026) and the fixes that followed.

## Who we defend against

The app has one owner and one account; everything under `/api` is that
owner's data. Lower-trust principals:
- anyone on the internet, who can reach `/api/auth/login`, `/api/auth/csrf`,
  `/api/health` and the SPA's static files;
- a page on another site the owner visits (cross-site links, forms, frames);
- someone who shares the owner's network or remote address;
- anyone who can read the repository or the Docker image.

The owner is not a threat to their own data. A finding needs a lower-trust
principal who gains something: owner-only issues (for example CSV formulas in
the owner's own exports) are not vulnerabilities.

## Rules by area

### Sign-in and sessions (`auth/`)
- The session is an HS256 JWT in the `ledger-session` cookie: HttpOnly, Secure
  outside local development, SameSite=Lax, valid 14 days. `SESSION_SECRET`
  must be at least 32 random characters. The `.env.example` placeholder passes
  that check, so never deploy it.
- `CredentialVerifier` compares the username in constant time and runs bcrypt
  even for a wrong username (`DUMMY_HASH`). Keep both, so responses don't reveal
  the username.
- **Login limits** (`LoginRateLimiter.attempt`):
  - 5 failures per username and 20 per address in 15 minutes.
  - Once a limit is reached, an attempt is refused before the password check
    (no bcrypt cost).
  - Otherwise the check runs and its real outcome is stored and committed.
    Only then do the failures stored by *other* attempts decide whether the
    result is revealed. So of any number of concurrent guesses, no more than
    the limit learn their result, and concurrent correct logins are never
    refused. Never go back to a plain count-then-record.
  - The limiter runs outside any transaction, so each step commits on its
    own. Wrapping it in a transaction breaks the guarantee, and so does
    `Propagation.NOT_SUPPORTED`, which held a pooled connection per login and
    deadlocked the pool at ten concurrent logins.
- **Known browsers** (`DeviceCookies`):
  - After a successful login the browser gets a `ledger-device` cookie, an
    HMAC over a device id and the username, keyed separately from the session
    secret.
  - It is HttpOnly, SameSite=Strict, sent only to `/api/auth/login`, and lasts a
    year.
  - Such a browser is limited only by its own failures, so strangers cannot lock
    the owner out of it.
  - It is **not** a JWT and must never be accepted as a session; `AuthWebTest`
    checks this.
- Usernames in logs go through `printable()` (no control characters).
  Login-attempt rows are kept 30 days and pruned through the `attempted_at`
  index.

### Request forgery and route exposure
- CSRF is the double-submit cookie (`csrf.spa()`): `XSRF-TOKEN` cookie, echoed as
  `X-XSRF-TOKEN`. Every write goes through `api()` in `frontend/src/lib/api.ts`.
  Never add another `fetch` for writes or a native `<form>` that posts to
  `/api`.
- Opening a URL must never change data: no route loaders or actions with side
  effects, no write in a mount effect. Writes run only from user events.
- Everything under `/api/**` needs a session except login, logout, the CSRF
  bootstrap and health (`SecurityConfig`). A new public route needs a written
  reason.

### Browser-side output and URLs
- Response headers: CSP `default-src 'self'` (no inline script: the theme script
  is the external `public/theme-init.js`), `frame-ancestors 'none'`,
  `X-Frame-Options: DENY`, HSTS, and `strict-origin-when-cross-origin` referrer
  policy. Keep `index.html` free of inline scripts.
- Render data as React text only: no `dangerouslySetInnerHTML`, `innerHTML`,
  `eval`, `javascript:` URLs or `window.open` with data.
- **Redirects:** the post-login `?next=` goes through `safeNext`, which keeps a
  target only if the browser's URL parser puts it on this origin. Never accept
  a redirect by checking string prefixes.
- **URL values into paths:** a route param or other URL value goes into an API
  path through `encodeURIComponent`. `decodeURIComponent` on a URL value is
  wrapped so that bad input (`#%`) cannot crash the page.

### Anything keyed by what a client sends
- A cache, map or table keyed by client-chosen values (paths, usernames,
  addresses) must be bounded, expire, and be indexed for its cleanup.
  `SpaConfig` serves the SPA fallback without a resource cache for this reason.
- Limits and counters must be atomic under concurrency. Test them with
  concurrent requests in an `*IT` test, not only with mocks.
- Upload size is enforced before parsing (10 MB, `application.yml`).

### Secrets, configuration and local development
- Secrets come only from the environment (`APP_PASSWORD_HASH`,
  `SESSION_SECRET`, `DATABASE_URL`). `.env` is never committed. Dev and test
  credentials exist only under `backend/src/test` and never reach the jar or
  the image (`Dockerfile` copies only the jar).
- `DevServer` publishes `dev`/`dev` and a fixed session secret, so it listens
  on 127.0.0.1. Open it to the network only on purpose
  (`SERVER_ADDRESS=0.0.0.0`).
- `backend/src/test/resources/dev-data/fitness.json` is a copy of the owner's
  real training plan. Decide before committing it whether it belongs in git
  history.
- The owner's real ledger for the dev server lives only in the git-ignored
  `backend/local/ledger.xlsm`. Never move it, or entries from it, under
  `src/`: the repository is public.
- Behind a reverse proxy, `forward-headers-strategy: native` trusts
  `X-Forwarded-For` only from internal proxy ranges. Keep the proxy appending
  or overwriting the client address.

## Known open items (hardening, not vulnerabilities)
- `DatabaseUrl` puts a malformed `DATABASE_URL`, password included, in the
  startup exception.
- `.gitignore` covers `.env` but not `.env.*`, `*.pem` or `*.key`.
- `application-migrate.yml` has a fallback session secret. It is inert, because
  that profile runs no web server.
- `MovedUnder` builds its redirect by joining strings. It is safe only because
  the base is a constant.
- There is no catch-all exception handler, so unexpected exceptions rely on
  Spring Boot's safe error defaults.
- CI: `aquasecurity/trivy-action@0.33.1` no longer resolves, so the image scan
  step likely fails. Pin actions by commit SHA and set `permissions:`.
- Owner-only races: double import commit, concurrent account reconcile and
  concurrent category moves.
- `login_attempt.ip_address` is `VARCHAR(64)`. An address longer than that,
  which is possible only through a misconfigured proxy, fails to store. The
  attempt then answers the same error whether the password was right or wrong,
  and is never counted.

## Checking a change
- **Security-relevant changes** to auth, `SecurityConfig`, anything public,
  anything keyed by client input, redirects or URL handling: add a test that
  fails without the protection. The concurrency and lockout tests in
  `LoginLockoutIT` show the pattern.
- **Auditing:** use the cloudflare security-audit-skill.
  - It works source-only when no sandbox exists: no target code runs, so
    nothing can be confirmed, and each finding carries a trace, the principal
    and the exact local test that would confirm it.
  - A re-run reads the prior run and is scoped to the change since then.
  - Past runs are kept outside the repo, in
    `C:\Users\ndolb\security-audit-skill\expense-tracker-spring\run-*`.
