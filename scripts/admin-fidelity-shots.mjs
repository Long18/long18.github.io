#!/usr/bin/env node
// Port admin prototype vs running /admin, side by side, at 1440x900 and 500x900.
// Needs the dev server (default http://localhost:5173, override with ADMIN_BASE) and local Supabase.
// Usage: node scripts/admin-fidelity-shots.mjs [screen ...]   e.g. `about-experience overview`
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../node_modules/@playwright/test/index.mjs';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 'file:///Users/long18/Desktop/Projects/Port/prototypes/admin/';
const BASE = (process.env.ADMIN_BASE ?? 'http://localhost:5173') + '/admin';
const OUT = join(repo, 'evidence/admin-fidelity');
const SIZES = [
  [1440, 900],
  [500, 900],
];

// name, Port page, v4 path, optional row click to open a detail
export const SCREENS = [
  ['overview', 'index.html', ''],
  ['projects', 'projects.html', '/projects'],
  ['projects-categories', 'projects.html?tab=categories', '/projects?tab=categories'],
  ['project-editor', 'project-editor.html', '/projects', 'project'],
  ['about-profile', 'about.html', '/about'],
  ['about-experience', 'about.html?tab=experience', '/about?tab=experience', 'row'],
  ['about-education', 'about.html?tab=education', '/about?tab=education', 'row'],
  ['about-skills', 'about.html?tab=skills', '/about?tab=skills', 'row'],
  ['story-site-text', 'story.html', '/story'],
  ['story-stage-content', 'story.html?tab=stage-content', '/story?tab=stage-content'],
  ['insights-traffic', 'insights.html', '/insights'],
  ['insights-journeys', 'insights.html?tab=journeys', '/insights?tab=journeys', 'row'],
  ['insights-health', 'insights.html?tab=health', '/insights?tab=health'],
  ['game-rules', 'game-design.html', '/game-design', 'row'],
  ['game-levels', 'game-design.html?tab=levels', '/game-design?tab=levels'],
  ['game-players', 'game-design.html?tab=players', '/game-design?tab=players'],
];

async function openRow(page, kind, isPort) {
  if (!kind) return;
  // Port's editor is its own page; v4 navigates to /projects/:id from the list.
  if (kind === 'project' && isPort) return;
  if (kind === 'project') {
    const link = page.locator('a.project-link').first();
    if (await link.count()) {
      await link.click().catch(() => {});
      await page.waitForURL(/\/admin\/projects\/[^/]+$/, { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(800);
      return;
    }
  }
  const row = page.locator('tbody tr, .mcard').first();
  if (await row.count()) await row.click().catch(() => {});
  await page.waitForTimeout(800);
}

async function overflowReport(page) {
  return page.evaluate(() => {
    const hscroll = document.documentElement.scrollWidth > innerWidth;
    const spill = [...document.querySelectorAll('.card *')].filter((el) => {
      const card = el.closest('.card');
      const r = el.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      return r.width > 0 && r.right > c.right + 1 && getComputedStyle(el.parentElement).overflowX === 'visible';
    }).length;
    return { hscroll, spill };
  });
}

const pick = process.argv.slice(2);
const screens = pick.length ? SCREENS.filter(([n]) => pick.includes(n)) : SCREENS;
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' });
const port = await browser.newPage();
const v4 = await browser.newPage();
await v4.goto(`${BASE}/sign-in`);
await v4.getByRole('button', { name: 'Sign in on this machine' }).click();
await v4.waitForURL(/\/admin$/, { timeout: 15000 });
const board = await browser.newPage();
const problems = [];

for (const [w, h] of SIZES) {
  await port.setViewportSize({ width: w, height: h });
  await v4.setViewportSize({ width: w, height: h });
  for (const [name, portPage, v4Path, click] of screens) {
    await port.goto(PORT + portPage);
    await port.waitForTimeout(300);
    await openRow(port, click, true);
    await v4.goto(BASE + v4Path);
    await v4.waitForTimeout(1500);
    await openRow(v4, click, false);
    const a = join(OUT, `${name}-${w}-port.png`);
    const b = join(OUT, `${name}-${w}-v4.png`);
    await port.screenshot({ path: a });
    await v4.screenshot({ path: b });
    // A link that leaves /admin (missing prefix) lands on the experience and still has no overflow.
    if (!(await v4.locator('.admin-root').count())) problems.push(`${name} @${w}: left the admin (${v4.url()})`);
    const report = await overflowReport(v4);
    if (report.hscroll || report.spill) problems.push(`${name} @${w}: hscroll=${report.hscroll} spill=${report.spill}`);
    const src = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
    await board.setViewportSize({ width: w * 2 + 24, height: h + 28 });
    await board.setContent(
      `<body style="margin:0;display:flex;gap:24px;font:600 14px sans-serif;background:#c0f">` +
        `<figure style="margin:0"><figcaption>PORT ${portPage}</figcaption><img src="${src(a)}"></figure>` +
        `<figure style="margin:0"><figcaption>V4 /admin${v4Path}</figcaption><img src="${src(b)}"></figure></body>`,
    );
    await board.screenshot({ path: join(OUT, `${name}-${w}-pair.png`) });
  }
}
await browser.close();
console.log(`admin-fidelity: ${screens.length * SIZES.length} pairs in ${OUT}`);
if (problems.length) {
  console.log(`overflow:\n  ${problems.join('\n  ')}`);
  process.exitCode = 1;
}
