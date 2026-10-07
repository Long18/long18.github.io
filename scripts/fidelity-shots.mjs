#!/usr/bin/env node
// Port vs v4 fidelity captures. Needs Port tree + localhost:5173/?experience.
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../node_modules/@playwright/test/index.mjs';
import { prepareV4, VISIT_MEMORY_KEY } from './fidelity-v4-prepare.mjs';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT_ROOT = '/Users/long18/Desktop/Projects/Port/prototypes/screens';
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
  const settle = pair.kind === 'loader' ? 250 : SETTLE_MS;
  await page.waitForTimeout(settle);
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
  await v4Page.addInitScript(
    ({ visitKey, plainOfferKey }) => {
      try {
        sessionStorage.removeItem(visitKey);
        localStorage.setItem(plainOfferKey, 'dismissed');
      } catch {
        /* storage unavailable */
      }
    },
    { visitKey: VISIT_MEMORY_KEY, plainOfferKey: 'portfolio.plainOffer' },
  );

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