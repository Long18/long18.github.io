import { expect, test, type Page } from '@playwright/test';

function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    errors.push(err.message);
  });
  return errors;
}

function stageAlternative(page: Page) {
  return page.locator('.sr-only p').filter({ hasText: 'Current stage:' });
}

async function focusBody(page: Page): Promise<void> {
  await page.evaluate(() => {
    if (!document.body.hasAttribute('tabindex')) {
      document.body.setAttribute('tabindex', '-1');
    }
    document.body.focus();
  });
  await expect
    .poll(() => page.evaluate(() => document.activeElement === document.body))
    .toBe(true);
}

async function holdSpaceOnBody(page: Page): Promise<void> {
  await focusBody(page);
  await page.keyboard.down(' ');
  await page.waitForTimeout(2_000);
  await page.keyboard.up(' ');
}

test.describe('experience smoke', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('opening gate hold then explore dock and locale', async ({ page }) => {
      test.setTimeout(120_000);
      const consoleErrors = trackConsoleErrors(page);
      const hud = page.locator('.hud');

      await page.goto('/?experience', { waitUntil: 'domcontentloaded' });

      await expect(page.locator('canvas[role="application"]')).toBeVisible({
        timeout: 15_000,
      });
      await expect(hud).toBeVisible({ timeout: 15_000 });
      expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);

      await expect(hud).toHaveAttribute('data-gate', 'shown', { timeout: 15_000 });
      await expect(
        page.getByRole('button', { name: 'Hold to start' }),
      ).toBeVisible({ timeout: 15_000 });

      await holdSpaceOnBody(page);
      await expect(hud).toHaveAttribute('data-state', 'running', { timeout: 15_000 });
      await expect(stageAlternative(page)).not.toContainText('Press start', {
        timeout: 15_000,
      });

      const stagesNav = page.getByRole('navigation', { name: 'Stages' });
      await stagesNav.hover();
      await page.getByRole('button', { name: 'LV 05' }).click();

      await expect(stageAlternative(page)).toContainText('Explore', {
        timeout: 20_000,
      });
      await page.getByRole('button', { name: 'List' }).click();
      await expect(
        page.locator('.explore-grid [role="gridcell"]').first(),
      ).toBeVisible({ timeout: 20_000 });

      const contactButton = page.getByRole('button', { name: 'Get in touch' });
      await contactButton.click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(contactButton).toBeFocused();

      await page
        .getByRole('button', { name: 'Language: English. Switch to Vietnamese' })
        .click();
      await expect(page).toHaveURL(/\/vi\/(?:\?.*)?$/);
      await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
    },
  );

  test('ruler jump explore dock and locale from opening gate', async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto('/?experience', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.hud[data-gate="shown"]')).toBeVisible({
      timeout: 15_000,
    });

    const stagesNav = page.getByRole('navigation', { name: 'Stages' });
    await stagesNav.hover();
    await page.getByRole('button', { name: 'LV 05' }).click();

    await expect(stageAlternative(page)).toContainText('Explore', {
      timeout: 20_000,
    });
    await page.getByRole('button', { name: 'List' }).click();
    await expect(
      page.locator('.explore-grid [role="gridcell"]').first(),
    ).toBeVisible({ timeout: 20_000 });

    const contactButton = page.getByRole('button', { name: 'Get in touch' });
    await contactButton.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(contactButton).toBeFocused();

    await page
      .getByRole('button', { name: 'Language: English. Switch to Vietnamese' })
      .click();
    await expect(page).toHaveURL(/\/vi\/(?:\?.*)?$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  });
});