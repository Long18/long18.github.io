/**
 * v4 page setup for Port parity screenshots — scripts/fidelity-shots.mjs
 */

import { prepareExploreV4Shot } from './fidelity-explore-prepare.mjs';

export const V4_URL = 'http://localhost:5173/?experience';
export const VISIT_MEMORY_KEY = 'portfolio.visit';

const STAGE_ID_BY_LEVEL = {
  1: 'player',
  2: 'shipped',
  3: 'stack',
  4: 'timeline',
  5: 'explore',
};

/** Port static beat: panel headline + optional scroll nudge after ruler jump. */
const STAGE_PANEL = {
  1: { stageId: 'player', headline: 'I build games', jumpAfterGate: false, scrollKeys: 0, localT: 0 },
  2: { stageId: 'shipped', headline: 'Shipped', jumpAfterGate: true, scrollKeys: 14, localT: null },
  3: { stageId: 'stack', headline: 'Stack', jumpAfterGate: true, scrollKeys: 12, localT: null },
  4: { stageId: 'timeline', headline: 'Timeline', jumpAfterGate: true, scrollKeys: 14, localT: null },
  5: { stageId: 'explore', headline: 'Explore', jumpAfterGate: true, scrollKeys: 0, localT: null },
};

/** @param {import('playwright').Page} page */
async function dismissConsent(page) {
  await page.getByRole('button', { name: 'Accept all' }).click({ timeout: 4000 }).catch(() => {});
}

/** @param {import('playwright').Page} page */
async function dismissPlainOffer(page) {
  const offer = page.getByRole('complementary', { name: 'Plain version offer' });
  await offer
    .getByRole('button', { name: 'Dismiss' })
    .click({ timeout: 2000 })
    .catch(() => {});
}

/** @param {import('playwright').Page} page */
async function passOpeningGate(page) {
  await page.waitForSelector('.hud[data-state="gate"]', { timeout: 15_000 });
  await page.evaluate(() => {
    if (!document.body.hasAttribute('tabindex')) {
      document.body.setAttribute('tabindex', '-1');
    }
    document.body.focus();
  });
  await page.keyboard.down(' ');
  await page.waitForTimeout(2_000);
  await page.keyboard.up(' ');
  await page.waitForSelector('.hud[data-state="running"]', { timeout: 20_000 });
  await page.waitForTimeout(400);
}

/** @param {import('playwright').Page} page */
async function jumpLevel(page, level) {
  const label = `LV ${String(level).padStart(2, '0')}`;
  const nav = page.getByRole('navigation', { name: 'Stages' });
  await nav.hover();
  await page.getByRole('button', { name: label }).click();
}

/** @param {import('playwright').Page} page */
async function waitStagePanel(page, stageId, headlinePart) {
  await page.waitForFunction(
    ({ id, part }) => {
      const panels = document.querySelector('.stage-panels');
      if (panels?.getAttribute('data-stage') !== id) return false;
      return document.body.innerText.includes(part);
    },
    { id: stageId, part: headlinePart },
    { timeout: 45_000 },
  );
  await page.waitForTimeout(1_200);
}

/** @param {import('playwright').Page} page */
async function scrollToLocal(page, stageId, t) {
  await page.evaluate(
    ({ id, localT }) => {
      globalThis.__portfolioFidelity?.dispatch({
        type: 'scrollToLocal',
        stageId: id,
        t: localT,
      });
    },
    { id: stageId, localT: t },
  );
  await page.waitForTimeout(600);
}

/** @param {import('playwright').Page} page */
async function nudgeStageScroll(page, count) {
  if (!count) return;
  await page.locator('canvas[role="application"]').focus();
  for (let i = 0; i < count; i += 1) {
    await page.keyboard.press('PageDown');
    await page.waitForTimeout(70);
  }
  await page.waitForTimeout(600);
}

/** @param {import('playwright').Page} page */
async function prepareStageShot(page, level) {
  const spec = STAGE_PANEL[level];
  await passOpeningGate(page);
  if (spec.jumpAfterGate) {
    await jumpLevel(page, level);
  }
  await waitStagePanel(page, spec.stageId, spec.headline);
  if (spec.localT !== null && spec.localT !== undefined) {
    await scrollToLocal(page, spec.stageId, spec.localT);
  } else {
    await nudgeStageScroll(page, spec.scrollKeys);
  }
}

/** @param {import('playwright').Page} page */
export async function prepareV4(page, pair) {
  const url = `${V4_URL}&_=${Date.now()}`;

  if (pair.kind === 'loader') {
    await page.goto(url, { waitUntil: 'commit' });
    await page.waitForSelector('#fp-backdrop__counter', { state: 'visible', timeout: 10_000 });
    const loadingHud = await page
      .waitForSelector('.hud[data-state="loading"]', { timeout: 4000 })
      .catch(() => null);
    if (loadingHud) {
      await page.getByRole('progressbar').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    }
    return;
  }

  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.hud', { timeout: 15_000 });
  await dismissConsent(page);
  await dismissPlainOffer(page);

  switch (pair.kind) {
    case 'gate':
      await page.waitForSelector('.hud[data-state="gate"]', { timeout: 15_000 });
      await page.waitForTimeout(2800);
      break;
    case 'stage':
      await prepareStageShot(page, pair.level);
      if (pair.level === 5) {
        await prepareExploreV4Shot(page);
      }
      break;
    case 'end-gate':
      await passOpeningGate(page);
      await jumpLevel(page, 2);
      await waitStagePanel(page, 'shipped', 'Shipped');
      await page.locator('canvas[role="application"]').focus();
      for (let i = 0; i < 120; i += 1) {
        await page.keyboard.press('PageDown');
        await page.waitForTimeout(40);
        const cont = page.getByRole('button', { name: 'Hold to continue to the next stage' });
        if (await cont.isVisible().catch(() => false)) break;
      }
      break;
    case 'jump':
      await passOpeningGate(page);
      await jumpLevel(page, 1);
      await waitStagePanel(page, 'player', 'I build games');
      await jumpLevel(page, 3);
      await page
        .getByRole('status')
        .filter({ hasText: /Jumping to LV/i })
        .first()
        .waitFor({ timeout: 12_000 })
        .catch(() => {});
      await page.waitForTimeout(800);
      break;
    case 'menu':
      await passOpeningGate(page);
      await jumpLevel(page, 1);
      await waitStagePanel(page, 'player', 'I build games');
      await page.getByRole('button', { name: 'Menu' }).click();
      await page.waitForSelector('.hud[data-state="menu"]', { timeout: 10_000 });
      break;
    case 'contact':
      await passOpeningGate(page);
      await jumpLevel(page, 5);
      await waitStagePanel(page, 'explore', 'Explore');
      await page.getByRole('button', { name: 'Get in touch' }).click();
      await page.getByRole('dialog').waitFor({ state: 'visible', timeout: 10_000 });
      break;
  }
}