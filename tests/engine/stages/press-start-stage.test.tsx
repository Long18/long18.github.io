// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { pressStartStage } from '../../../src/engine/stages/press-start/press-start-stage';
import type { StageContext } from '../../../src/engine/stages/stage-view';

const ctx = { snapshot: buildSnapshot(snapshotFixture, 'en'), locale: 'en' } as StageContext;
const css: string = readFileSync('src/styles/press-start.css', 'utf8');

// §14: the DOM keeps the headline; the world set draws the trio, crowd and coin fountain.
describe('press-start fill', () => {
  const html = renderToStaticMarkup(pressStartStage.Component({ ctx }));
  it('renders the name and role from content', () => {
    expect(html).toContain('<h1 class="press-start__name">William</h1>');
    expect(html).toContain('Game Engineer');
  });
  it('draws no characters, coins or actor anchors in the DOM', () => {
    expect(html).not.toContain('press-start__mate');
    expect(html).not.toContain('data-actor-anchor');
    expect(html).not.toContain('coin.png');
    expect(html).not.toContain('<img');
  });
  it('keeps a camera path and a cast for the world set', () => {
    expect(pressStartStage.cameraPath?.(0).fov).toBeGreaterThan(0);
    expect(pressStartStage.cast).toBeTypeOf('function');
  });
  it('runs no CSS loops that reduced motion would have to stop', () => {
    expect(css).not.toMatch(/animation:/);
  });
});
