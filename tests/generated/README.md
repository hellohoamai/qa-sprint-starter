# AI-generated drafts

`npm run ai:generate` writes here. Treat every file as a draft:

1. Read it. Delete tests that check nothing useful.
2. Run it: `npx playwright test tests/generated/<file> --project=desktop-chrome`
3. Fix locators and add the edge cases the model missed.
4. Move it into `tests/e2e/` once it passes three runs in a row.

Drafts in this folder still run in CI, so a broken draft shows up fast.
