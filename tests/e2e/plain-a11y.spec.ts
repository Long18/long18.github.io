import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { listPlainPagePaths } from './list-plain-page-paths.mjs';
import { newPlainNoJsContext, newPlainStaticContext } from './plain-static-context';

const axeTags = ['wcag2a', 'wcag2aa', 'wcag21aa'];
const pagePaths = listPlainPagePaths();

test.describe('pre-rendered plain pages', () => {
  test.beforeAll(() => {
    expect(pagePaths.length).toBeGreaterThan(0);
  });

  for (const pagePath of pagePaths) {
    test(`axe ${pagePath}`, async ({ browser }) => {
      const context = await newPlainStaticContext(browser);
      const page = await context.newPage();
      await page.goto(pagePath, { waitUntil: 'domcontentloaded' });
      const results = await new AxeBuilder({ page }).withTags(axeTags).analyze();
      expect(results.violations, formatViolations(pagePath, results.violations)).toEqual([]);
      await context.close();
    });

    test(`document structure ${pagePath}`, async ({ browser }) => {
      const context = await newPlainNoJsContext(browser);
      const page = await context.newPage();
      await page.goto(pagePath, { waitUntil: 'domcontentloaded' });
      const lang = await page.locator('html').getAttribute('lang');
      expect(lang?.trim(), `${pagePath}: missing html lang`).toBeTruthy();
      await expect(page.locator('h1'), `${pagePath}: h1 count`).toHaveCount(1);
      await context.close();
    });
  }
});

function formatViolations(
  pagePath: string,
  violations: { id: string }[],
): string {
  if (violations.length === 0) {
    return '';
  }
  return `${pagePath}: ${violations.map((v) => v.id).join(', ')}`;
}

test('keyboard skip link on /about/', async ({ browser }) => {
  const context = await newPlainStaticContext(browser);
  const page = await context.newPage();
  await page.goto('/about/', { waitUntil: 'domcontentloaded' });
  await page.keyboard.press('Tab');
  const skip = page.locator('a[href="#main"]');
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await context.close();
});