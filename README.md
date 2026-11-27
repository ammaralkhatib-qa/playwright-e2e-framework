# Playwright E2E Framework

[![Playwright Tests](https://github.com/ammaralkhatib-qa/playwright-e2e-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/ammaralkhatib-qa/playwright-e2e-framework/actions/workflows/playwright.yml)
![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

A production-style test automation framework built with **Playwright + TypeScript**.
It covers three layers in one project: **UI end-to-end tests** (Page Object Model) on
[Sauce Demo](https://www.saucedemo.com), **API tests with schema validation** on
[DummyJSON](https://dummyjson.com), and an **accessibility smoke** with axe-core.
CI runs everything on Chromium, Firefox and WebKit and publishes the HTML report.

Author: **Ammar Alkhatib**, QA Engineer (ISTQB® CTFL 4.0.1).

## What this shows

| Skill a QA Automation role asks for      | Where to find it in this repo                                                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| UI automation with a maintainable design | Page Object Model in `src/pages`, shared header component, no selectors inside specs                         |
| Playwright depth                         | Custom fixtures (logged-in page, API clients, worker-scoped token), tags, `test.step`, projects, traces      |
| API testing                              | Typed client in `src/api`, status + **zod schema** checks on every response, negative and 404 cases          |
| Test design techniques                   | Data-driven equivalence partitions (login, checkout form), boundary checks (pagination past the last page)   |
| Business-rule verification               | Checkout totals recomputed independently: item total + 8% tax = total, for 2 items and the whole catalogue   |
| Accessibility                            | axe-core scan (WCAG 2.1 A/AA + best practices) with a documented baseline of third-party issues              |
| Defect reporting                         | Two real bugs found and written up in [`docs/BUG_REPORTS.md`](docs/BUG_REPORTS.md), guarded by `test.fail()` |
| CI/CD                                    | GitHub Actions: lint + typecheck gate, 4-way matrix, merged HTML report, deploy to GitHub Pages              |
| Code quality                             | TypeScript `strict`, ESLint (typescript-eslint + eslint-plugin-playwright), Prettier                         |

## Test inventory

Counts come from `npx playwright test --list --project=api --project=chromium` on the real suite.

| Area           | Spec file                             | Tests  | What is covered                                                                                                                           |
| -------------- | ------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Login          | `tests/ui/login.spec.ts`              | 9      | Valid login, 6 data-driven negative cases (locked out, wrong/case-changed password, empty fields), error dismiss, protected-page redirect |
| Inventory      | `tests/ui/inventory.spec.ts`          | 8      | Product cards, default sort, sort by name and price in both directions, details page consistency                                          |
| Cart           | `tests/ui/cart.spec.ts`               | 5      | Add/remove from list and cart page, badge count, persistence across reload and navigation                                                 |
| Checkout       | `tests/ui/checkout.spec.ts`           | 7      | Full E2E order, 4 form-validation errors, totals for the whole catalogue, cancel keeps the cart                                           |
| Session        | `tests/ui/session.spec.ts`            | 4      | Logout and access control, reset app state, cart after re-login, BUG-01 guard                                                             |
| Accessibility  | `tests/a11y/accessibility.spec.ts`    | 2      | axe-core scan of login and inventory pages                                                                                                |
| Auth API       | `tests/api/auth.spec.ts`              | 8      | Token login, 3 invalid-login cases (400), `/auth/me` with valid, missing and bad tokens, BUG-02 guard                                     |
| Products API   | `tests/api/products.spec.ts`          | 9      | List, pagination, past-the-end page, `select`, sorting, search (hit/no hit), get by id, 404                                               |
| Product writes | `tests/api/product-mutations.spec.ts` | 6      | Add (201), update, delete, proof that writes are simulated, 404 on update/delete                                                          |
| **Total**      |                                       | **58** | **12 tagged `@smoke`, 46 tagged `@regression`**                                                                                           |

UI and accessibility specs (35 tests) run once per browser project; API specs (23 tests) run once.
In CI that is 35 x 3 browsers + 23 = **128 test executions** per push.

### Local results

Two consecutive full runs on Windows 11, Chromium + API, 4 workers, 27-Nov-2026:

| Run | Result                       | Duration |
| --- | ---------------------------- | -------- |
| 1   | 58 passed, 0 failed, 0 flaky | 36.5 s   |
| 2   | 58 passed, 0 failed, 0 flaky | 42.6 s   |

The two `test.fail()` tests count as passed while their bug still reproduces (expected failure).
Firefox and WebKit run in CI only.

Hardening found on the way: in an early run the burger menu ignored a click made during a
re-render (1 failure in the first 3 runs). The closed menu is parked off-screen, so a plain
visibility check cannot detect that; `Header.openMenu()` now retries the click until the menu
links are inside the viewport. The session spec then passed 12 of 12 times with `--repeat-each=3`,
followed by the two clean full runs above.

![Playwright HTML report from a local run](docs/report.png)

## Architecture

```mermaid
flowchart LR
    subgraph Specs["tests/"]
        UI["ui/*.spec.ts"]
        A11Y["a11y/*.spec.ts"]
        API["api/*.spec.ts"]
    end

    subgraph Framework["src/"]
        FX["fixtures/index.ts<br/>loggedInPage · page objects<br/>api · authedApi · accessToken<br/>makeAxeBuilder"]
        POM["pages/<br/>LoginPage · InventoryPage<br/>ItemDetailsPage · CartPage<br/>Checkout* · Header"]
        CLIENT["api/DummyJsonClient"]
        SCHEMA["api/schemas.ts (zod)<br/>expectSchema()"]
        CFG["config/env.ts"]
    end

    DATA["data/<br/>users · products · checkout<br/>api · a11y-known-issues"]

    UI --> FX
    A11Y --> FX
    API --> FX
    FX --> POM
    FX --> CLIENT
    API --> SCHEMA
    UI --> DATA
    API --> DATA
    A11Y --> DATA
    CFG --> FX
    POM --> SAUCE[("saucedemo.com")]
    CLIENT --> DUMMY[("dummyjson.com")]
```

Design decisions:

- **Specs read like test cases.** Locators and page mechanics live in page objects; specs only
  hold steps and assertions. Locators use the site's `data-test` attributes (`testIdAttribute`)
  or accessible roles, never CSS chains.
- **Fixtures remove setup noise.** `loggedInPage` signs in through the UI and hands over the
  inventory page; `authedApi` reuses one token per worker instead of logging in for every test.
- **Assertions are independent of the app.** Sorting is checked against a sort done in the test,
  and checkout totals are recomputed from the line prices, so the test does not trust the app's own math.
- **Every API response is schema-checked.** `expectSchema()` asserts the status, validates the body
  with zod and returns a typed object; a mismatch prints every failing field.
- **Known issues are explicit.** Third-party accessibility findings live in
  `data/a11y-known-issues.ts` with a reason; real bugs have reports and `test.fail()` guards.

## Accessibility baseline

The scan uses WCAG 2.1 A/AA rules plus axe best practices. On the real site the scan found **no WCAG
2.1 A/AA violations** on either page. It did report these best-practice issues, which belong to the
third-party site and are therefore baselined (reported, annotated in the HTML report, not failing):

| Page      | axe rule               | Impact   | Why it is accepted                                   |
| --------- | ---------------------- | -------- | ---------------------------------------------------- |
| Login     | `page-has-heading-one` | moderate | No `<h1>`; the logo is a styled `<div>`              |
| Login     | `region`               | moderate | Logo sits outside any landmark (`<header>`/`<main>`) |
| Inventory | `page-has-heading-one` | moderate | No `<h1>`; the "Products" title is a `<span>`        |

Any other violation (new rule, or any WCAG A/AA rule) fails the test.

## How to run

Prerequisites: Node.js 20 or newer.

```bash
npm ci
npx playwright install chromium      # add firefox webkit to run all browsers

npm test                  # API + Chromium (the default local run)
npm run test:smoke        # only @smoke
npm run test:regression   # only @regression
npm run test:api          # API tests only, no browser needed
npm run test:ui           # UI tests on Chromium
npm run test:a11y         # accessibility smoke
npm run test:all-browsers # everything on Chromium, Firefox and WebKit (as in CI)
npm run report            # open the last HTML report
npm run lint              # ESLint + Prettier check
npm run typecheck         # tsc --noEmit
```

Configuration is in `playwright.config.ts`. Target URLs can be overridden without code changes:
`BASE_URL=https://other-env npm test` and `API_BASE_URL=...`. On CI (`CI=true`) tests retry twice,
use 2 workers and write blob reports; locally there are no retries. On failure Playwright keeps a
trace, a screenshot and a video.

## CI pipeline

`.github/workflows/playwright.yml` runs on every push and pull request to `main`:

1. **Lint & typecheck** - ESLint, Prettier and `tsc` must pass before any test runs.
2. **Tests** - a matrix of `api`, `chromium`, `firefox`, `webkit`, each uploading a blob report.
3. **Merge HTML report** - blob reports are merged into one HTML report, uploaded as the
   `playwright-report` artifact.
4. **Publish to GitHub Pages** (push to `main` only) - the merged report is deployed with
   `actions/upload-pages-artifact` + `actions/deploy-pages`.

> To enable step 4, open **Settings > Pages** in the repository and set
> **Build and deployment > Source** to **GitHub Actions**. Without that setting the deploy job fails
> while the test jobs and the report artifact still work.

## Project structure

```text
.
├── .github/workflows/playwright.yml   CI: lint -> 4-way test matrix -> merged report -> Pages
├── data/                              Test data (users, products, checkout cases, a11y baseline)
├── docs/                              Report screenshot and bug reports
├── scripts/capture-report-screenshot.mjs
├── src/
│   ├── api/                           DummyJsonClient, zod schemas, expectSchema()
│   ├── config/env.ts                  Base URLs (overridable by env vars)
│   ├── fixtures/index.ts              Custom Playwright fixtures
│   ├── pages/                         Page objects + components/Header
│   └── utils/money.ts                 Currency parsing and rounding
├── tests/
│   ├── a11y/                          axe-core scans
│   ├── api/                           DummyJSON API tests
│   └── ui/                            Sauce Demo E2E tests
├── eslint.config.mjs
├── playwright.config.ts
└── tsconfig.json
```

## About the test targets

Sauce Demo and DummyJSON are public sites built for test-automation practice. The credentials in
`data/` are the demo accounts these sites publish; there are no secrets in this repository.
DummyJSON simulates write operations, so add/update/delete tests verify the response contract and
include a test proving that nothing is persisted.

## License

[MIT](LICENSE) © 2026 Ammar Alkhatib
