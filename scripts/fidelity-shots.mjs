// Owner-review shots: one PNG per stage at 1440x900 and 500x900 under evidence/ink/review/.
// Usage: node scripts/fidelity-shots.mjs [stage-id]   (press-start, player, shipped, stack, timeline, explore)
// Serves dist/ with `vite preview` unless FIDELITY_URL names a running server. Run `pnpm build` first.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const STAGES = ['press-start', 'player', 'shipped', 'stack', 'timeline', 'explore'];
const only = process.argv[2];
if (only && !STAGES.includes(only)) throw new Error(`unknown stage "${only}"; use one of ${STAGES.join(', ')}`);
const OUT = 'evidence/ink/review';
mkdirSync(OUT, { recursive: true });

let server;
let base = process.env.FIDELITY_URL;
if (!base) {
  const port = 4179;
  server = spawn('pnpm', ['exec', 'vite', 'preview', '--port', String(port), '--strictPort'], { stdio: 'ignore' });
  base = `http://localhost:${port}`;
  for (let i = 0; i < 60; i++) if (await fetch(base).then((r) => r.ok, () => false)) break; else await new Promise((r) => setTimeout(r, 500));
}

const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const shown = (p) => p.evaluate(() => document.querySelector('.stage-host section:not([hidden])')?.dataset.stage);
const ruler = (p) => p.evaluate(() => Number(document.querySelector('.ruler')?.style.getPropertyValue('--ruler-progress')));
const wait = (p, ms) => p.waitForTimeout(ms);

// Ruler progress at which each stage ends (RULER_MARKS in src/engine/core/segments.ts, then 1).
const ENDS = { player: 0.2, shipped: 0.45, stack: 0.7, timeline: 0.95, explore: 1 };

// Steer the wheel until the ruler sits just inside the stage's end (full local progress), correcting overshoot.
async function toStageEnd(p, id) {
  const goal = ENDS[id] - 0.01;
  await p.waitForFunction((want) => document.querySelector('.stage-host section:not([hidden])')?.dataset.stage === want, id, { timeout: 15000 }); // a jump crosses a cover first
  if (id === 'explore') return; // last stage: the jump already lands at full progress, and the wheel zooms the map
  for (let i = 0; i < 300; i++) {
    await wait(p, 250);
    const now = await ruler(p);
    const inside = (await shown(p)) === id;
    if (inside && Math.abs(now - goal) < 0.01) return;
    if (!inside || now > goal) await p.mouse.wheel(0, -30);
    else await p.mouse.wheel(0, now < goal - 0.05 ? 120 : 20);
  }
}

try {
  for (const width of [1440, 500]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(`${base}/?experience`, { waitUntil: 'load' });
    await p.getByRole('button', { name: 'Accept all' }).click({ timeout: 3000 }).catch(() => {});
    await p.waitForSelector('.loader[data-open]', { state: 'attached', timeout: 30000 });
    await p.waitForSelector('.hud[data-state="gate"]', { timeout: 30000 });
    await wait(p, 2500);
    const shot = (name) => p.screenshot({ path: `${OUT}/${name}-${width}.png` });
    if (!only || only === 'press-start') await shot('press-start');
    await p.keyboard.down('Space'); await wait(p, 2200); await p.keyboard.up('Space');
    await p.waitForSelector('.hud[data-state="running"]', { timeout: 30000 });
    await wait(p, 800);
    for (const [i, id] of STAGES.slice(1).entries()) {
      if (only && only !== id) continue;
      await p.locator('.ruler__jump').nth(i).evaluate((el) => el.click());
      await wait(p, 1500);
      await toStageEnd(p, id);
      await wait(p, 1200);
      console.log(width, id, 'shown', await shown(p), 'ruler', (await ruler(p)).toFixed(3));
      await shot(id);
      if (id === 'explore') {
        await p.locator('.explore-map__marker').first().evaluate((el) => el.click());
        await wait(p, 1200);
        await shot('explore-card');
      }
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  server?.kill();
}
