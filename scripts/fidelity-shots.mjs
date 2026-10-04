#!/usr/bin/env node
// Port vs v4 fidelity captures. Needs Port tree + localhost:5173/?experience.
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../node_modules/@playwright/test/index.mjs';
import { prepareExploreV4Shot } from './fidelity-explore-prepare.mjs';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT_ROOT = '/Users/long18/Desktop/Projects/Port/prototypes/screens';
const V4_URL = 'http://localhost:5173/?experience';
const OUT = join(repo, 'evidence/fidelity');
const SETTLE_MS = 4000;
const SIZES = [
  [1280, 800],
  [375, 812],
];

const PAIRS = [
  { name: 'gate', port: 'gate.html', kind: 'gate' },
  { name: 'stage-1-player', port: 'stage-1-player.html', kind: 'stage', level: 1, title: 'Player' },
  { name: 'stage-2-shipped', port: 'stage-2-shipped.html', kind: 'stage', level: 2, title: 'Shipped' },
  { name: 'stage-3-stack', port: 'stage-3-stack.html', kind: 'stage', level: 3, title: 'Stack' },
  { name: 'stage-4-timeline', port: 'stage-4-timeline.html', kind: 'stage', level: 4, title: 'Timeline' },
  { name: 'stage-5-explore', port: 'stage-5-explore.html', kind: 'stage', level: 5, title: 'Explore' },
  { name: 'stage-end-gate', port: 'stage-end-gate.html', kind: 'end-gate' },
  { name: 'stage-jump', port: 'stage-jump.html', kind: 'jump' },
  { name: 'loader', port: 'loader.html', kind: 'loader' },
  { name: 'menu-open', port: 'menu-open.html', kind: 'menu' },
  { name: 'contact-dialog', port: 'contact-dialog.html', kind: 'contact' },
];

function portFileUrl(file) {
  return `file://${join(PORT_ROOT, file)}`;
}

function shotPath(name, w, h, side) {
  return join(OUT, `${name}-${w}x${h}-${side}.png`);
}

async function focusBody(page) {
  await page.evaluate(() => {
    if (!document.body.hasAttribute('tabindex')) {
      document.body.setAttribute('tabindex', '-1');
    }
    document.body.focus();
  });
}

async function passGate(page) {
  await focusBody(page);
  await page.keyboard.down(' ');
  await page.waitForTimeout(2000);
  await page.keyboard.up(' ');
  await page.waitForSelector('.hud[data-state="running"]', { timeout: 20_000 });
}

async function jumpLevel(page, level) {
  const label = `LV ${String(level).padStart(2, '0')}`;
  const nav = page.getByRole('navigation', { name: 'Stages' });
  await nav.hover();
  await page.getByRole('button', { name: label }).click();
}

async function waitStageTitle(page, title) {
  await page.waitForFunction(
    (t) => {
      const el = document.querySelector('.sr-only');
      return el?.textContent?.includes('Current stage:') && el.textContent.includes(t);
    },
    title,
    { timeout: 25_000 },
  );
}

async function prepareV4(page, pair) {
  await page.goto(V4_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.hud', { timeout: 15_000 });

  switch (pair.kind) {
    case 'gate':
      await page.waitForSelector('.hud[data-gate="shown"]', { timeout: 15_000 });
      break;
    case 'loader':
      await page.getByRole('progressbar').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
      break;
    case 'stage':
      await jumpLevel(page, pair.level);
      await waitStageTitle(page, pair.title);
      if (pair.level === 5) {
        await prepareExploreV4Shot(page);
      }
      break;
    case 'end-gate':
      await jumpLevel(page, 2);
      await waitStageTitle(page, 'Shipped');
      await page.locator('canvas[role="application"]').focus();
      for (let i = 0; i < 120; i += 1) {
        await page.keyboard.press('PageDown');
        await page.waitForTimeout(40);
        const cont = page.getByRole('button', { name: 'Hold to continue to the next stage' });
        if (await cont.isVisible().catch(() => false)) break;
      }
      break;
    case 'jump':
      await passGate(page);
      await waitStageTitle(page, 'Player');
      await jumpLevel(page, 4);
      await page
        .locator('.sr-only [role="status"]')
        .filter({ hasText: /jump/i })
        .waitFor({ timeout: 8000 })
        .catch(() => {});
      await page.waitForTimeout(800);
      break;
    case 'menu':
      await passGate(page);
      await page.getByRole('button', { name: 'Menu' }).click();
      await page.waitForSelector('.hud[data-state="menu"]', { timeout: 10_000 });
      break;
    case 'contact':
      await jumpLevel(page, 5);
      await waitStageTitle(page, 'Explore');
      await page.getByRole('button', { name: 'Get in touch' }).click();
      await page.getByRole('dialog').waitFor({ state: 'visible', timeout: 10_000 });
      break;
  }
}

async function shootPort(page, url, out, w, h) {
  await page.setViewportSize({ width: w, height: h });
  await page.goto(url);
  await page.mouse.move(w * 0.4, h * 0.38);
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: out });
}

async function shootV4(page, pair, out, w, h, resizeAfterWide) {
  if (resizeAfterWide) {
    await page.setViewportSize({ width: 1280, height: 800 });
    await prepareV4(page, pair);
    await page.setViewportSize({ width: w, height: h });
  } else {
    await page.setViewportSize({ width: w, height: h });
    await prepareV4(page, pair);
  }
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: out });
}

function pngDataUrl(path) {
  return `data:image/png;base64,${readFileSync(path).toString('base64')}`;
}

async function shootPair(page, portP, v4P, out, w, h) {
  const a = pngDataUrl(portP);
  const b = pngDataUrl(v4P);
  const html = `<!DOCTYPE html><style>*{margin:0}body{display:flex;width:${w}px;height:${h}px}img{flex:1;width:50%;height:100%;object-fit:cover}</style><img src="${a}"/><img src="${b}"/>`;
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(html);
  await page.waitForTimeout(200);
  await page.screenshot({ path: out });
}

async function main() {
  if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

  const browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files', '--use-angle=metal'] });
  const portPage = await browser.newPage();
  const v4Page = await browser.newPage();
  const pairPage = await browser.newPage();

  const only = process.env.FIDELITY_ONLY?.split(',').filter(Boolean);
  const pairs = only ? PAIRS.filter((p) => only.includes(p.name)) : PAIRS;
  for (const [w, h] of SIZES) {
    const tag = `${w}x${h}`;
    for (const pair of pairs) {
      const portOut = shotPath(pair.name, w, h, 'port');
      const v4Out = shotPath(pair.name, w, h, 'v4');
      const pairOut = shotPath(pair.name, w, h, 'pair');
      const url = portFileUrl(pair.port);
      await shootPort(portPage, url, portOut, w, h);
      const wideNav = pair.kind !== 'loader' && w === 375;
      await shootV4(v4Page, pair, v4Out, w, h, wideNav);
      await shootPair(pairPage, portOut, v4Out, pairOut, w, h);
      console.log('ok', pair.name, tag);
    }
  }

  await browser.close();
  console.log('done', OUT);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});