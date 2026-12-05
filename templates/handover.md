# QA Sprint Handover — [APP NAME]

Delivered [DATE] by Harry Mai.

## What you have now

| Item | Where |
| --- | --- |
| [N] automated flows ([N] tests) | `tests/e2e/` |
| API tests | `tests/api/` |
| CI on every pull request + weekday mornings | `.github/workflows/e2e.yml` |
| AI failure triage in the job summary | `scripts/ai-triage.ts` |
| AI test drafts from acceptance criteria | `scripts/ai-generate-tests.ts` |
| Walkthrough video | [LOOM LINK] |

## Daily use

- A red build: open the job summary first. BUG means fix the app; TEST_OUTDATED means update the test; FLAKY means look at the trace.
- New feature: write acceptance criteria in `specs/`, run `npm run ai:generate -- --spec specs/<feature>.md --url <path>`, review the draft, move it to `tests/e2e/`.
- Changed a screen: update its page object in `tests/pages/`, not each test.

## Settings

| Setting | Where | Value |
| --- | --- | --- |
| `BASE_URL` | Repo → Settings → Variables | [staging URL] |
| `API_BASE_URL` | Repo → Settings → Variables | [API URL] |
| `ANTHROPIC_API_KEY` | Repo → Settings → Secrets | your key (optional) |

## Known gaps

- [Flows not automated yet and why]
- [Flaky areas to watch]
