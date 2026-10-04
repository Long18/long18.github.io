/**
 * Stage 5 (Explore) v4 capture prep — consent, map view, scroll to full map pose.
 * Used by scripts/fidelity-shots.mjs.
 */

/** @param {import('playwright').Page} page */
export async function prepareExploreV4Shot(page) {
  await page.getByRole('button', { name: 'Accept all' }).click({ timeout: 8000 }).catch(() => {});
  await page.locator('canvas[role="application"]').waitFor({ timeout: 15_000 });
  await page.locator('.explore-panel[data-view="city"]').waitFor({ timeout: 15_000 });
  await page.locator('canvas[role="application"]').focus();
  for (let i = 0; i < 40; i += 1) {
    await page.keyboard.press('PageDown');
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(3000);
}