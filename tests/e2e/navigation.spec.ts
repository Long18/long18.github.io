import { expect, test, type Page } from '@playwright/test';

async function enterExperience(page: Page): Promise<void> {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Accept all' }).click({ timeout: 3_000 }).catch(() => {});
  await page.waitForSelector('.loader[data-open]', { state: 'attached', timeout: 30_000 });
  await page.evaluate(() => {
    document.body.setAttribute('tabindex', '-1');
    document.body.focus();
  });
  await page.keyboard.down(' ');
  await page.locator('.hud[data-state="running"]').waitFor({ timeout: 30_000 }).catch(() => {});
  await page.keyboard.up(' ');
  await expect(page.locator('.hud[data-state="running"]')).toBeVisible({ timeout: 30_000 });
}

test.describe('page navigation', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('Shipped button and Explore List both open the projects page', async ({ page }) => {
    test.setTimeout(180_000);
    await enterExperience(page);

    await page.locator('.ruler__jump').nth(1).click();
    const all = page.getByRole('link', { name: 'See all projects' });
    await expect(all).toBeVisible({ timeout: 20_000 });
    await all.click();
    await expect(page).toHaveURL(/\/projects\/$/);
    await expect(page.locator('.works')).toBeVisible({ timeout: 15_000 });

    await page.goBack();
    await expect(page.locator('.hud')).toBeVisible({ timeout: 30_000 });
    // The page transition back still covers the ruler for a moment under software WebGL.
    await page.locator('.ruler__jump').nth(4).click({ timeout: 20_000 });
    const list = page.getByRole('link', { name: 'See all projects' });
    await expect(list).toBeVisible({ timeout: 20_000 });
    await list.click();
    await expect(page).toHaveURL(/\/projects\/$/);
    await expect(page.locator('.works')).toBeVisible({ timeout: 15_000 });
  });
});
