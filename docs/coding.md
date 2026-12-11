# Coding standard

This repository is held to the "thermo-nuclear" code-quality bar (cursor-team-kit
`thermo-nuclear-code-quality-review` skill). The whole codebase was restructured
to it in December 2026. New code meets it from the start; it is not something to
clean up later.

## The bar

- **Look for the simpler structure first.** Before adding code, ask whether a
  different structure makes the change smaller. Prefer a move that *deletes*
  branches, helpers, modes or layers over one that moves them around. If a
  refactor leaves the reader holding as many concepts as before, it has not
  helped.
- **No spaghetti growth.** Do not bolt new `if`s, one-off flags or special cases
  onto an unrelated flow. Give the logic a place of its own (a helper, a
  service, a policy method) and call it.
- **Direct, boring code.** No thin or identity wrappers, no pass-through
  helpers, no generic "magic" that hides a simple data shape. Extract a helper
  only when it earns its keep: reuse, a name that explains, or a test seam that
  matters.
- **Typed boundaries.** Use records and typed rows, not `Map`s, casts, `any` or
  `unknown`. Make optionality explicit (`Optional<T>`, `T | null`) only where a
  value really can be missing; never use a silent fallback to hide an unclear
  invariant.
- **Logic lives in its canonical layer.** Reuse the existing helper instead of a
  bespoke one-off (see the map below).
- **Atomic, not half-applied.** Related writes happen together. Check-then-act
  across separate transactions is a bug unless something serialises it (see the
  login limiter: store the attempt, then count).
- **Size.** A main Java class over ~250 lines, or a frontend file over ~300,
  needs a reason; split it by concern. No file crosses 1000 lines.
- **Dead code goes,** together with its tests. Nothing is kept "for reference".

Before calling a change done, ask the skill's questions: Is there a simpler
structure? Did this add branching where an abstraction belongs? Is each piece
of logic in the right layer? Did a file grow past a healthy size? Is every
abstraction earning its keep? Is the flow atomic?

## Where things live

### Backend (`backend/`, package `com.dolbaia.ledger`)

- **One package per feature** (`account`, `category`, `expense`, `obligation`,
  `imports`, `export`, `rule`, `dashboard`, `fitness`, `auth`). Shared code is in
  `common` and `config`. `common` never imports a feature package.
- **Controllers are thin.** They do binding, validation and the HTTP status.
  Logic and `@Transactional` live in the feature's service.
- **One repository per file.** Lookups go through `LedgerRepository.require(...)`
  via the repository's own `require(id)`, never a hand-written
  `findById(...).orElseThrow(...)`.
- **Errors.** Throw `ApiException.badRequest / unauthorized / forbidden /
  notFound / conflict / tooManyRequests` with a stable `code`.
  `GlobalExceptionHandler` turns every error into `application/problem+json`,
  Spring Security refusals included.
- **Response and validation types.** Responses are records (`IdResponse`,
  `OkResponse`, the views' `of()`). Repeated validation is a composed
  constraint: `@MoneyAmount`, and in fitness `@Weight`, `@Reps`, `@SetCount`.
- **Shared helpers.** CSV goes through `common/Csv`. Money uses `BigDecimal`
  end to end; `Money` holds only generic helpers, and each feature keeps its own
  formulas.
- **Native SQL** lives in one place per feature (for example
  `DashboardQueries`), with typed rows.
- **Schema changes** are a new Flyway file `Vn__what.sql`. Never edit a
  migration that has shipped (`V1__init.sql`). Hibernate only validates.

### Frontend (`frontend/src`)

- **Modules.** Features are modules (`modules/finance`, `modules/fitness`),
  registered in `modules/index.ts`. Modules never import each other, and shared
  code never imports a module; ESLint enforces both. What two modules need goes
  into `components/` or `lib/`.
- **Requests and data.**
  - `lib/api.ts` `api()` is the only way to reach the backend: same-origin, the
    CSRF header on writes, and problems turned into `ApiError`.
  - Reads are `usePage(path, fallback)` hooks in each module's `queries.ts`.
  - Writes are user-event actions built on `lib/actions/form-action.ts`.
- **Copy.** It lives in typed per-feature objects (`{ ka, en } satisfies
  Record<Locale, …>`) and the shared dictionary, never as inline `ka ? … : …`.
  Fitness screens are English-only on purpose, because e2e matches their text.
- **UI.** Use the existing pieces in `components/ui` (`Button`, `Field`,
  `ChoiceChip`, `Card`, `Notice`, `PageHeader`, `Table`, …) and
  `components/layout` before writing new markup or style strings.
- **Pages** are folders (`index` plus parts) once they have sections. Derived
  state is a pure function in `lib/` with its own tests.

## Behaviour that refactors must keep

A restructure changes none of these:
- HTTP paths and verbs, JSON field names (including `@JsonProperty("case")`),
  200 vs 201 vs 204, the problem `code`/`errors` shape, and CSV bytes;
- e2e selectors (labels, roles, test ids, texts, DOM order).

## Tests and checks

- **Bugs:** write the failing test first and watch it fail, then fix.
- **Backend:** `cd backend && ./mvnw -B verify` runs unit tests and the `*IT`
  integration tests, which boot the whole app on embedded PostgreSQL. Use an
  `*IT` test whenever the database, concurrency or the real security chain
  matters.
- **Frontend:** `cd frontend && pnpm lint && pnpm typecheck && pnpm test &&
  pnpm build`. Tests that need a DOM start with `// @vitest-environment jsdom`.
- **End to end:** `pnpm test:e2e` (desktop Chrome and Pixel 7). Stop the dev
  backend first, because Playwright reuses whatever listens on 8080. On
  Windows, kill leftover `postgres.exe` from `Temp/embedded-pg` afterwards.
- **No commits** unless asked. Never stash, reset or switch branches under
  someone else's uncommitted work.
