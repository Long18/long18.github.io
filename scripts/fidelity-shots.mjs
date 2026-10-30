// Owner-review shots: PNGs per stage at mid and end progress, 1440×900 and 500×900 under evidence/ink/review/.
// Usage: node scripts/fidelity-shots.mjs [stage-id]
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

// Ruler ranges follow RULER_MARKS in src/engine/core/segments.ts; press-start is the gate screen (t = 0, no ruler).
const STAGES = [
  { id: 'press-start', start: 0, end: 0 },
  { id: 'player', start: 0, end: 0.2 },
  { id: 'shipped', start: 0.2, end: 0.45 },
  { id: 'stack', start: 0.45, end: 0.7 },
  { id: 'timeline', start: 0.7, end: 0.95 },
  { id: 'explore', start: 0.95, end: 1 },
];

const only = process.argv[2];
if (only && !STAGES.some((s) => s.id === only)) {
  throw new Error(`unknown stage "${only}"; use one of ${STAGES.map((s) => s.id).join(', ')}`);
}

const OUT = 'evidence/ink/review';
mkdirSync(OUT, { recursive: true });

let server;
let base = process.env.FIDELITY_URL;
if (!base) {
  const port = Number(process.env.SHOTS_PORT ?? 4179);
  // Own process group: killing only pnpm leaves the vite child listening on the port.
  server = spawn('pnpm', ['exec', 'vite', 'preview', '--port', String(port), '--strictPort'], { stdio: 'ignore', detached: true });
  base = `http://localhost:${port}`;
  for (let i = 0; i < 60; i += 1) {
    if (await fetch(base).then((r) => r.ok, () => false)) break;
    await new Promise((r) => setTimeout(r, 500));
  }
}

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

const shown = (p) => p.evaluate(() => document.querySelector('.stage-host section:not([hidden])')?.dataset.stage);
const ruler = (p) => p.evaluate(() => Number(document.querySelector('.ruler')?.style.getPropertyValue('--ruler-progress')));
const wait = (p, ms) => p.waitForTimeout(ms);

const waitWorldDrawn = (p) =>
  p.waitForSelector('.world-canvas[data-drawn="true"]', { state: 'attached', timeout: 45_000 });

async function wheelToProgress(p, goal, stageId) {
  if (stageId === 'explore') return;
  for (let i = 0; i < 120; i += 1) {
    await wait(p, 200);
    const now = await ruler(p);
    const inside = (await shown(p)) === stageId;
    if (inside && Math.abs(now - goal) < 0.008) return;
    if (!inside || now > goal) await p.mouse.wheel(0, -40);
    else await p.mouse.wheel(0, now < goal - 0.05 ? 140 : 24);
  }
}

try {
  for (const width of [1440, 500]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log(width, 'PAGE ERROR', e.message));
    p.on('console', (m) => m.type() === 'error' && console.log(width, 'CONSOLE ERROR', m.text().slice(0, 300)));
    await p.goto(`${base}/?experience`, { waitUntil: 'load' });
    await p.getByRole('button', { name: 'Accept all' }).click({ timeout: 3000 }).catch(() => {});
    await p.waitForSelector('.loader[data-open]', { state: 'attached', timeout: 30_000 });
    await p.waitForSelector('.hud[data-state="gate"]', { timeout: 30_000 });
    await waitWorldDrawn(p);
    await wait(p, 1200);

    const shot = (name) => p.screenshot({ path: `${OUT}/${name}-${width}.png` });

    if (!only || only === 'press-start') await shot('press-start');

    // Hold until the gate passes: software WebGL stalls frames, so a fixed wall-clock hold can fall short.
    await p.keyboard.down('Space');
    await p.waitForSelector('.hud[data-state="running"]', { timeout: 30_000 });
    await p.keyboard.up('Space');
    await waitWorldDrawn(p);
    await wait(p, 800);

    for (const [jumpIndex, stage] of STAGES.slice(1).entries()) {
      if (only && only !== stage.id) continue;
      await p.locator('.ruler__jump').nth(jumpIndex).evaluate((el) => el.click());
      await p.waitForFunction((want) => document.querySelector('.stage-host section:not([hidden])')?.dataset.stage === want, stage.id, {
        timeout: 20_000,
      });
      await waitWorldDrawn(p);
      await wait(p, 900);
      const mid = stage.start + (stage.end - stage.start) * 0.5;
      await wheelToProgress(p, mid, stage.id);
      await wait(p, 800);
      await shot(`${stage.id}-mid`);
      await wheelToProgress(p, stage.id === 'explore' ? 1 : stage.end - 0.01, stage.id);
      await wait(p, 1000);
      console.log(width, stage.id, 'shown', await shown(p), 'ruler', (await ruler(p)).toFixed(3));
      await shot(stage.id);
      if (stage.id === 'explore') {
        const pin = await p.evaluate(() => {
          const el = document.querySelector('.explore-map__input');
          const x = el?.getAttribute('data-fidelity-pin-x');
          const y = el?.getAttribute('data-fidelity-pin-y');
          return x && y ? { x: Number(x), y: Number(y) } : null;
        });
        if (pin && Number.isFinite(pin.x) && Number.isFinite(pin.y) && pin.x > 0 && pin.y > 0) {
          await p.mouse.click(pin.x, pin.y);
        } else console.log(width, 'explore pin: no projected coords, using map centre');
        if (!pin || pin.x <= 0 || pin.y <= 0) {
          const box = await p.locator('.explore-map__input').boundingBox();
          if (box) await p.mouse.click(box.x + box.width * 0.52, box.y + box.height * 0.48);
        }
        const card = await p.waitForSelector('.explore-map__card', { timeout: 15_000 }).catch(() => null);
        if (card) {
          await wait(p, 900);
          await shot('explore-card');
        } else console.log(width, 'explore card: no pin under the click, shot skipped');
      }
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  if (server) process.kill(-server.pid);
}