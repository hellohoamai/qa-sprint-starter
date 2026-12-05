# QA Sprint Starter

[![E2E tests](https://github.com/hellohoamai/qa-sprint-starter/actions/workflows/e2e.yml/badge.svg)](https://github.com/hellohoamai/qa-sprint-starter/actions/workflows/e2e.yml)

**Automated tests for your startup's key flows, running in CI on every deploy, with AI that writes the first draft and explains every failure.**

This is the kit I use in the **Launch-Ready QA Sprint**: in two weeks, your app goes from "someone clicks around before release" to a Playwright suite your team owns. Fork it and point it at your app to try it yourself.

> Built by [Harry Mai](https://github.com/hellohoamai), Software Quality Engineer with 15+ years in test automation for FinTech, loyalty and compliance platforms. [Portfolio](PORTFOLIO_URL) · [Book a 15-min call](CALENDLY_URL)

---

## What's inside

| | What it does | Where |
| --- | --- | --- |
| **E2E tests** | Real user flows on desktop and mobile Chrome, with page objects | `tests/e2e/`, `tests/pages/` |
| **API tests** | Fast checks with no browser | `tests/api/` |
| **AI test generation** | Turns acceptance criteria into a Playwright draft, using the page's real accessibility tree | `scripts/ai-generate-tests.ts` |
| **AI failure triage** | Sorts each failure into BUG, FLAKY, TEST_OUTDATED or ENVIRONMENT, with a suggested fix | `scripts/ai-triage.ts` |
| **CI** | Runs on every PR and weekday mornings; triage lands in the job summary | `.github/workflows/e2e.yml` |
| **Templates** | QA audit report and sprint handover doc | `templates/` |

The demo targets [Playwright's TodoMVC demo](https://demo.playwright.dev/todomvc) and [JSONPlaceholder](https://jsonplaceholder.typicode.com), so CI is green out of the box.

## How AI fits in

```
 acceptance criteria ──► AI draft ──► human review ──► tests/e2e ──► CI on every PR
                                                                        │
                       fix app / fix test / fix flake ◄── AI triage ◄───┘ (on failure)
```

AI does the repetitive parts: first drafts and sorting failures. A human still reviews every test and makes the release call.

## Quick start

```bash
git clone https://github.com/hellohoamai/qa-sprint-starter.git
cd qa-sprint-starter
npm ci
npx playwright install chromium
npm test            # all tests
npm run test:smoke  # @smoke only, under a minute
npm run report      # open the HTML report with traces
```

## Generate tests from acceptance criteria

1. Copy `.env.example` to `.env` and add `ANTHROPIC_API_KEY`.
2. Write criteria in `specs/` (see `specs/todo.md`).
3. Run:

```bash
npm run ai:generate -- --spec specs/todo.md --url /todomvc/#/
```

The draft lands in `tests/generated/`. With `--url`, the script reads the page's accessibility tree first, so locators match what is really on the page instead of guesses. Review it, run it, then move it to `tests/e2e/`.

## Triage failures

```bash
npm test; npm run ai:triage
```

Writes `reports/triage.md`. In CI it also appears in the GitHub job summary, so whoever sees a red build knows straight away whether to fix the app or the test. Without an API key it still lists the failures and marks retried passes as flaky.

## Use it on your app

1. Set `BASE_URL` and `API_BASE_URL` in `.env` (local) and in **Settings → Variables** (CI). Use staging, never production.
2. Add `ANTHROPIC_API_KEY` in **Settings → Secrets** if you want AI triage in CI.
3. Replace `tests/pages/TodoPage.ts` with a page object per screen.
4. Start with the flows that make money: signup, login, checkout.
5. Tag fast, must-pass tests `@smoke` and release blockers `@critical`.

## Conventions

- Locators: `getByRole`, `getByLabel`, `getByTestId`. No CSS classes or XPath.
- No `waitForTimeout`. Web-first assertions only.
- Every test creates its own data.
- Retries are on in CI only, so flaky tests show up as flaky instead of hiding.

## Want this set up for you?

The **Launch-Ready QA Sprint** is two weeks, fixed price: an audit report of your key flows, 10–15 automated flows, CI on every deploy, and a handover your team can maintain.

[See the offer](LANDING_URL) · [Book a 15-min call](CALENDLY_URL) · hoa.mai1908@gmail.com

## License

MIT
