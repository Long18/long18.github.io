import { expect, test, type Page } from '@playwright/test';

// The ruler jumps to content stages 1–5; press-start is the gate screen before them.
const STAGES = ['player', 'shipped', 'stack', 'timeline', 'explore'] as const;

function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

async function focusBody(page: Page): Promise<void> {
  await page.evaluate(() => {
    if (!document.body.hasAttribute('tabindex')) document.body.setAttribute('tabindex', '-1');
    document.body.focus();
  });
}

/** Holds Space until the gate passes: software WebGL stalls frames, so wall time alone is not enough. */
async function holdSpaceOnBody(page: Page): Promise<void> {
  await focusBody(page);
  await page.keyboard.down(' ');
  await page.locator('.hud[data-state="running"]').waitFor({ timeout: 30_000 }).catch(() => {});
  await page.keyboard.up(' ');
}

/**
 * True when the world canvas shows more than one colour. Reads a screenshot with every other element hidden:
 * the WebGL buffer is not preserved, so drawImage on the canvas itself reads back blank.
 */
async function worldCanvasHasPixels(page: Page): Promise<boolean> {
  const canvas = page.locator('.world-canvas');
  if ((await canvas.count()) === 0) return false;
  // A page shot, not canvas.screenshot(): the canvas is fixed full-viewport, and the element shot's
  // "stable" wait times out when software WebGL stalls frames on CI.
  const png = await page.screenshot({
    style: 'body * { visibility: hidden !important; } .world-canvas { visibility: visible !important; }',
  });
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const copy = document.createElement('canvas');
    copy.width = img.width;
    copy.height = img.height;
    const ctx = copy.getContext('2d');
    if (!ctx || img.width < 2) return false;
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, copy.width, copy.height);
    for (let i = 4; i < data.length; i += 4) {
      if (data[i] !== data[0] || data[i + 1] !== data[1] || data[i + 2] !== data[2]) return true;
    }
    return false;
  }, png.toString('base64'));
}

test.describe('experience smoke', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('gate, stages, world canvas, explore projects link', { tag: '@webgl' }, async ({ page }) => {
    test.setTimeout(180_000);
    const consoleErrors = trackConsoleErrors(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Accept all' }).click({ timeout: 3_000 }).catch(() => {});
    await page.waitForSelector('.loader[data-open]', { state: 'attached', timeout: 30_000 });
    await expect(page.locator('.world-canvas')).toBeAttached();

    await holdSpaceOnBody(page);
    await expect(page.locator('.hud[data-state="running"]')).toBeVisible({ timeout: 30_000 });

    for (let i = 0; i < STAGES.length; i += 1) {
      await page.locator('.ruler__jump').nth(i).click();
      const stageId = STAGES[i];
      await expect(
        page.locator(`.stage-host section[data-stage="${stageId}"]:not([hidden])`),
      ).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('.world-canvas')).toBeAttached();
      await expect
        .poll(() => worldCanvasHasPixels(page), { timeout: 20_000, intervals: [250, 500, 1000] })
        .toBe(true);
    }

    expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);

    await page.getByRole('link', { name: 'See all projects' }).click();
    await expect(page).toHaveURL(/\/projects\/$/);
  });
});