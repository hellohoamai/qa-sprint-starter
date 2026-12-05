/**
 * AI failure triage: reads Playwright's JSON report and sorts every failure into
 * BUG, FLAKY, TEST_OUTDATED or ENVIRONMENT, with a reason and a suggested fix.
 *
 *   npm test; npm run ai:triage
 *
 * Writes reports/triage.md, and the GitHub Actions job summary when run in CI.
 * Without ANTHROPIC_API_KEY it still writes the failure list, without AI labels.
 * It never fails the build: the test step decides that.
 */
import type { JSONReport, JSONReportSuite } from '@playwright/test/reporter';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ask, extractCodeBlock, hasApiKey, MODEL, stripAnsi } from './lib/ai';

const REPORT = 'reports/results.json';
const OUT = 'reports/triage.md';

type Category = 'BUG' | 'FLAKY' | 'TEST_OUTDATED' | 'ENVIRONMENT' | 'UNKNOWN';

interface Failure {
  id: number;
  title: string;
  file: string;
  project: string;
  status: 'unexpected' | 'flaky';
  attempts: number;
  error: string;
}

interface Verdict {
  id: number;
  category: Category;
  confidence: 'high' | 'medium' | 'low';
  reason: string;
  fix: string;
}

function collectFailures(report: JSONReport): Failure[] {
  const failures: Failure[] = [];

  const walk = (suite: JSONReportSuite, path: string[]) => {
    const here = suite.title ? [...path, suite.title] : path;
    for (const spec of suite.specs) {
      for (const t of spec.tests) {
        if (t.status !== 'unexpected' && t.status !== 'flaky') continue;
        const errors = t.results
          .flatMap((r) => r.errors.map((e) => e.message))
          .map((m) => stripAnsi(m).slice(0, 1500));
        failures.push({
          id: failures.length + 1,
          title: [...here, spec.title].join(' › '),
          file: `${spec.file}:${spec.line}`,
          project: t.projectName,
          status: t.status,
          attempts: t.results.length,
          error: [...new Set(errors)].join('\n---\n') || 'No error message recorded.',
        });
      }
    }
    for (const child of suite.suites ?? []) walk(child, here);
  };

  for (const suite of report.suites) walk(suite, []);
  return failures;
}

const SYSTEM = `You triage failed Playwright tests for a QA engineer.
For each failure choose one category:
- BUG: the app behaves wrongly (wrong text, wrong state, server error, missing element that should exist).
- FLAKY: timing or ordering problem; passed on retry, or the error is a timeout with no clear app fault.
- TEST_OUTDATED: the app changed on purpose and the test still expects the old UI or copy.
- ENVIRONMENT: network, DNS, auth, missing test data, third-party outage.
Be honest about confidence. Reply with one \`\`\`json block: an array of
{"id": number, "category": string, "confidence": "high"|"medium"|"low", "reason": string (max 25 words), "fix": string (max 25 words)}.`;

const ENV_ERROR = /ENOTFOUND|ECONNREFUSED|ECONNRESET|ETIMEDOUT|EAI_AGAIN|net::ERR_|Executable doesn't exist|401 Unauthorized|503 Service Unavailable/;

/** Rule-based labels, used when there is no API key or the AI call fails. */
function ruleBased(f: Failure): Verdict {
  if (f.status === 'flaky') {
    return { id: f.id, category: 'FLAKY', confidence: 'high', reason: 'Failed, then passed on retry.', fix: 'Look for missing awaits or shared test data.' };
  }
  if (ENV_ERROR.test(f.error)) {
    return { id: f.id, category: 'ENVIRONMENT', confidence: 'high', reason: 'Network, auth or setup error before the app was tested.', fix: 'Check BASE_URL, credentials and that the environment is up.' };
  }
  return { id: f.id, category: 'UNKNOWN', confidence: 'low', reason: 'Needs a human look (no AI label).', fix: 'Open the trace in the HTML report.' };
}

async function classify(failures: Failure[]): Promise<Verdict[]> {
  const fallback = failures.map(ruleBased);
  if (!hasApiKey()) return fallback;

  const prompt = failures
    .map((f) => `### Failure ${f.id}\nTest: ${f.title}\nFile: ${f.file}\nProject: ${f.project}\nStatus: ${f.status} after ${f.attempts} attempt(s)\nError:\n${f.error}`)
    .join('\n\n');

  try {
    const reply = await ask(SYSTEM, prompt, 4000);
    const parsed = JSON.parse(extractCodeBlock(reply, 'json')) as Verdict[];
    return failures.map((f) => parsed.find((v) => v.id === f.id) ?? fallback[f.id - 1]);
  } catch (err) {
    console.warn('AI triage failed, writing the failure list without labels:', err instanceof Error ? err.message : err);
    return fallback;
  }
}

function toMarkdown(report: JSONReport, failures: Failure[], verdicts: Verdict[]): string {
  const s = report.stats;
  const lines = [
    '## Test triage',
    '',
    `**${s.expected} passed · ${s.unexpected} failed · ${s.flaky} flaky · ${s.skipped} skipped** in ${(s.duration / 1000).toFixed(0)}s`,
    '',
  ];
  if (failures.length === 0) {
    lines.push('All tests passed. Nothing to triage.');
    return lines.join('\n') + '\n';
  }

  const order: Category[] = ['BUG', 'ENVIRONMENT', 'TEST_OUTDATED', 'FLAKY', 'UNKNOWN'];
  const counts = order.map((c) => `${c}: ${verdicts.filter((v) => v.category === c).length}`).join(' · ');
  lines.push(hasApiKey() ? `Classified by ${MODEL}. ${counts}` : counts, '');
  lines.push('| # | Category | Test | Project | Why | Suggested fix |', '| --- | --- | --- | --- | --- | --- |');

  const rows = failures
    .map((f, i) => ({ f, v: verdicts[i] }))
    .sort((a, b) => order.indexOf(a.v.category) - order.indexOf(b.v.category));
  for (const { f, v } of rows) {
    const cell = (t: string) => t.replace(/\|/g, '\\|').replace(/\n/g, ' ');
    lines.push(`| ${f.id} | **${v.category}** (${v.confidence}) | ${cell(f.title)} | ${f.project} | ${cell(v.reason)} | ${cell(v.fix)} |`);
  }
  lines.push('', 'Open the HTML report artifact for traces, screenshots and videos.');
  return lines.join('\n') + '\n';
}

async function main() {
  if (!existsSync(REPORT)) {
    console.error(`No report at ${REPORT}. Run the tests first: npm test`);
    process.exit(0);
  }
  const report = JSON.parse(readFileSync(REPORT, 'utf8')) as JSONReport;
  const failures = collectFailures(report);
  const verdicts = await classify(failures);
  const md = toMarkdown(report, failures, verdicts);

  mkdirSync('reports', { recursive: true });
  writeFileSync(OUT, md);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);

  console.log(md);
  console.log(`Saved to ${OUT}`);
}

main();
