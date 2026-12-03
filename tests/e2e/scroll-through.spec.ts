import { expect, test, type Page } from '@playwright/test';

const STAGES = ['player', 'shipped', 'stack', 'timeline', 'explore'] as const;

const currentStage = (page: Page) =>
  page.evaluate(() => document.querySelector('.stage-host section:not([hidden])')?.getAttribute('data-stage') ?? null);

/** Regression: wheel input alone, plus the hold gates' Space, must carry a visitor from the gate to Explore. */
test.describe('scroll through', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('wheel and hold reach every stage, never stuck at a gate', { tag: '@webgl' }, async ({ page }) => {
    test.setTimeout(240_000);
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Accept all' }).click({ timeout: 3_000 }).catch(() => {});
    await page.waitForSelector('.loader[data-open]', { state: 'attached', timeout: 30_000 });
    await page.evaluate(() => {
      document.body.setAttribute('tabindex', '-1');
      document.body.focus();
    });
    await page.keyboard.down(' ');
    await page.locator('.hud[data-state="running"]').waitFor({ timeout: 30_000 });
    await page.keyboard.up(' ');
    await page.mouse.move(700, 450);

    const reached = new Set<string>();
    const deadline = Date.now() + 200_000;
    while (!reached.has('explore') && Date.now() < deadline) {
      for (let i = 0; i < 30; i += 1) {
        await page.mouse.wheel(0, 100);
        await page.waitForTimeout(16);
      }
      const before = await currentStage(page);
      if (before) reached.add(before);
      // A hold stage ends only by holding Space; once the hold completes the stage must change.
      if (before === 'player' || before === 'stack') {
        // Hold until the stage changes, not a fixed time: stage 1 holds 3 s (segments.ts) and software WebGL stalls frames.
        await page.keyboard.down(' ');
        await expect.poll(() => currentStage(page), { timeout: 15_000 }).not.toBe(before).catch(() => {});
        await page.keyboard.up(' ');
      }
      const after = await currentStage(page);
      if (after) reached.add(after);
    }
    expect([...reached].sort()).toEqual([...STAGES].sort());
  });
});
