import { type TestInfo } from '@playwright/test';
import type AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../../src/fixtures';
import { knownA11yIssues, type KnownA11yIssue } from '../../data/a11y-known-issues';

type AxeResults = Awaited<ReturnType<AxeBuilder['analyze']>>;

/** Attaches the full scan, annotates known third-party issues and fails only on unexpected ones. */
async function expectNoNewViolations(
  results: AxeResults,
  known: KnownA11yIssue[],
  testInfo: TestInfo,
): Promise<void> {
  await testInfo.attach('axe-violations.json', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  const knownIds = new Set(known.map((issue) => issue.ruleId));
  for (const violation of results.violations.filter((v) => knownIds.has(v.id))) {
    testInfo.annotations.push({
      type: 'known a11y issue',
      description: `${violation.id} (${violation.impact}, ${violation.nodes.length} node(s)): ${violation.help}`,
    });
  }

  const unexpected = results.violations
    .filter((v) => !knownIds.has(v.id))
    .map((v) => `${v.id} [${v.impact}] ${v.help} - ${v.nodes.length} node(s)`);
  expect(unexpected, 'accessibility violations not in the known-issues baseline').toEqual([]);
}

test.describe('Accessibility smoke (WCAG 2.1 A/AA + best practices)', () => {
  test(
    'login page has no unexpected violations',
    { tag: ['@smoke', '@a11y'] },
    async ({ loginPage, makeAxeBuilder }, testInfo) => {
      await loginPage.goto();
      await expect(loginPage.loginButton).toBeVisible();

      const results = await makeAxeBuilder().analyze();

      await expectNoNewViolations(results, knownA11yIssues.login, testInfo);
    },
  );

  test(
    'inventory page has no unexpected violations',
    { tag: ['@smoke', '@a11y'] },
    async ({ loggedInPage, makeAxeBuilder }, testInfo) => {
      await expect(loggedInPage.items.first()).toBeVisible();

      const results = await makeAxeBuilder().analyze();

      await expectNoNewViolations(results, knownA11yIssues.inventory, testInfo);
    },
  );
});
