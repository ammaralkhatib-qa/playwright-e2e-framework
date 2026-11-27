// Captures docs/report.png from the local HTML report (run `npm test` first).
import { chromium } from '@playwright/test';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const reportFile = resolve('playwright-report', 'index.html');
if (!existsSync(reportFile)) {
  console.error('No report found at playwright-report/index.html - run `npm test` first.');
  process.exit(1);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
await page.goto(pathToFileURL(reportFile).href);
await page.getByText('Passed').first().waitFor();
await page.screenshot({ path: 'docs/report.png', fullPage: false });
await browser.close();
console.log('Saved docs/report.png');
