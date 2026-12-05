/**
 * AI test generation: acceptance criteria in, Playwright draft out.
 *
 *   npm run ai:generate -- --spec specs/todo.md
 *   npm run ai:generate -- --spec specs/checkout.md --url /checkout --out tests/generated/checkout.spec.ts
 *
 * With --url, the script opens the page and sends its accessibility tree to the model,
 * so the draft uses locators that really exist instead of guessed ones.
 *
 * The output is a DRAFT. A human reviews it, runs it, and only then moves it into tests/e2e.
 */
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { ask, extractCodeBlock, MODEL } from './lib/ai';

const { values } = parseArgs({
  options: {
    spec: { type: 'string' },
    out: { type: 'string' },
    url: { type: 'string' },
  },
});

if (!values.spec) {
  console.error('Usage: npm run ai:generate -- --spec specs/<feature>.md [--url /path] [--out tests/generated/<name>.spec.ts]');
  process.exit(1);
}

const specPath = values.spec;
const outPath = values.out ?? join('tests/generated', basename(specPath, '.md') + '.generated.spec.ts');
const baseURL = process.env.BASE_URL ?? 'https://demo.playwright.dev';

function readDir(dir: string): string {
  if (!existsSync(dir)) return '';
  return readdirSync(dir)
    .filter((f) => f.endsWith('.ts'))
    .map((f) => `// ${join(dir, f)}\n${readFileSync(join(dir, f), 'utf8')}`)
    .join('\n\n');
}

async function captureAriaSnapshot(path: string): Promise<string> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(new URL(path, baseURL).toString());
    return await page.locator('body').ariaSnapshot();
  } finally {
    await browser.close();
  }
}

const SYSTEM = `You are a senior QA automation engineer writing Playwright tests in TypeScript.
Rules:
- Import { test, expect } from '@playwright/test' and reuse the page objects you are given; import them with relative paths from the output file's folder.
- One test per acceptance criterion. Put the criterion id in the test title, e.g. "AC-2: ...".
- Prefer getByRole, getByLabel, getByPlaceholder, getByTestId. Never use CSS classes, XPath or nth-child.
- Never use page.waitForTimeout. Rely on web-first assertions (await expect(...).toHaveText()).
- Each test sets up its own data and does not depend on another test.
- Arrange, act, assert, separated by a blank line.
- If a criterion cannot be tested from the information given, write test.fixme with a one-line reason.
Return only one \`\`\`ts code block, with no explanation.`;

async function main() {
  const spec = readFileSync(specPath, 'utf8');
  const pageObjects = readDir('tests/pages');
  const example = existsSync('tests/e2e/todo.spec.ts') ? readFileSync('tests/e2e/todo.spec.ts', 'utf8') : '';

  let aria = '';
  if (values.url) {
    console.log(`Reading accessibility tree of ${values.url} ...`);
    aria = await captureAriaSnapshot(values.url);
  }

  const prompt = [
    `Output file: ${outPath}`,
    `## Acceptance criteria\n${spec}`,
    pageObjects && `## Existing page objects\n\`\`\`ts\n${pageObjects}\n\`\`\``,
    example && `## Style reference (an existing reviewed test)\n\`\`\`ts\n${example}\n\`\`\``,
    aria && `## Accessibility tree of the page (real roles and names)\n\`\`\`yaml\n${aria}\n\`\`\``,
  ]
    .filter(Boolean)
    .join('\n\n');

  console.log(`Generating tests with ${MODEL} ...`);
  const reply = await ask(SYSTEM, prompt);
  const code = extractCodeBlock(reply, 'ts');

  const header = `// AI-generated draft from ${specPath} (${MODEL}, ${new Date().toISOString().slice(0, 10)}).\n// Review, run and harden before moving it into tests/e2e.\n\n`;
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, header + code + '\n');

  console.log(`\nDraft written to ${outPath}`);
  console.log(`Next: npx playwright test ${outPath} --project=desktop-chrome`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
