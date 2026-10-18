import AxeBuilder from '@axe-core/playwright';
// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { existsSync, readFileSync } from 'node:fs';
import { expect, test, type Browser } from '@playwright/test';

import { buildSnapshot, type ContentSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { listPages } from '../../src/plain/plain-page-list';

const axeTags = ['wcag2a', 'wcag2aa', 'wcag21aa'];
// The build pre-renders from the generated snapshot when CI or a local run wrote one (load-snapshot.ts).
const GENERATED_EN = 'src/content/snapshot/generated/en.json';
const builtSnapshot: ContentSnapshot = existsSync(GENERATED_EN)
  ? (JSON.parse(readFileSync(GENERATED_EN, 'utf8')) as ContentSnapshot)
  : buildSnapshot(snapshotFixture, 'en');
const pagePaths = listPages(builtSnapshot).map((page) => page.path);

async function noJsContext(browser: Browser) {
  return browser.newContext({ javaScriptEnabled: false });
}

/** axe needs script to run, so pages load with their own scripts aborted (axe hangs with JS disabled). */
async function scriptAbortedContext(browser: Browser) {
  const context = await browser.newContext();
  await context.route(/\.(m?js)(\?|$)/, (route) => route.abort());
  return context;
}

function formatViolations(pagePath: string, violations: { id: string }[]): string {
  if (violations.length === 0) return '';
  return `${pagePath}: ${violations.map((v) => v.id).join(', ')}`;
}

test.describe('pre-rendered plain pages', () => {
  test.beforeAll(() => {
    expect(pagePaths.length).toBeGreaterThan(0);
  });

  for (const pagePath of pagePaths) {
    test(`axe ${pagePath}`, async ({ browser }) => {
      const context = await scriptAbortedContext(browser);
      const page = await context.newPage();
      await page.goto(pagePath, { waitUntil: 'domcontentloaded' });
      const results = await new AxeBuilder({ page }).withTags(axeTags).analyze();
      expect(results.violations, formatViolations(pagePath, results.violations)).toEqual([]);
      await context.close();
    });

    test(`document structure ${pagePath}`, async ({ browser }) => {
      const context = await noJsContext(browser);
      const page = await context.newPage();
      await page.goto(pagePath, { waitUntil: 'domcontentloaded' });
      const lang = await page.locator('html').getAttribute('lang');
      expect(lang?.trim(), `${pagePath}: missing html lang`).toBeTruthy();
      await expect(page.locator('h1'), `${pagePath}: h1 count`).toHaveCount(1);
      await context.close();
    });
  }
});

test('keyboard skip link on /about/', async ({ browser }) => {
  const context = await noJsContext(browser);
  const page = await context.newPage();
  await page.goto('/about/', { waitUntil: 'domcontentloaded' });
  await page.keyboard.press('Tab');
  const skip = page.locator('a[href="#main"]');
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await context.close();
});