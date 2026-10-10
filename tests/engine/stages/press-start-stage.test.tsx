// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { CROWD, TICKER_COINS } from '../../../src/engine/stages/press-start/press-start-crowd';
import { pressStartStage } from '../../../src/engine/stages/press-start/press-start-stage';
import type { StageContext } from '../../../src/engine/stages/stage-view';

const ctx = { snapshot: buildSnapshot(snapshotFixture, 'en'), locale: 'en' } as StageContext;
const css: string = readFileSync('src/styles/press-start.css', 'utf8');
const count = (html: string, s: string) => html.split(s).length - 1;

describe('press-start fill', () => {
  const html = renderToStaticMarkup(pressStartStage.Component({ ctx }));
  it('renders the crowd from config on both sides', () => {
    expect(count(html, 'press-start__mate ')).toBe(CROWD.length);
    expect(CROWD.some((m) => m.side === 'left') && CROWD.some((m) => m.side === 'right')).toBe(true);
  });
  it('renders two aria-hidden copies of the coin ticker', () => {
    expect(html).toContain('press-start__ticker" aria-hidden="true"');
    expect(count(html, '<img src="/art/dontlookup/coin.png"')).toBe(TICKER_COINS * 2);
  });
  it('keeps each ticker strip at least one viewport wide so the loop has no gap', () => {
    expect(css).toMatch(/press-start__strip \{[^}]*min-width: 100vw/);
  });
  it('pauses idle loops under reduced motion', () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*animation: none/);
  });
});
