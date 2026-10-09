import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { stageCopy } from '../../../src/content/stage-copy';
import { playerData } from '../../../src/engine/stages/player/player-data';
import { playerStage } from '../../../src/engine/stages/player/player-stage';
import { playerVars } from '../../../src/engine/stages/player/player-vars';
import type { StageContext } from '../../../src/engine/stages/stage-view';

const base = buildSnapshot(snapshotFixture, 'en');
const withStarts = (...starts: string[]) => ({
  ...base,
  experience: starts.map((started_on, i) => ({ ...base.experience[0], id: `e${i}`, started_on })),
});
const TODAY = new Date('2026-11-24T00:00:00Z');

describe('playerData', () => {
  it('counts whole years from the earliest start', () => {
    expect(playerData(withStarts('2021-01-01', '2018-03-01'), TODAY)).toEqual({ years: 8 });
  });
  it('is 0 with no rows', () => {
    expect(playerData({ ...base, experience: [] }, TODAY)).toEqual({ years: 0 });
  });
});

describe('playerVars', () => {
  it('ends complete', () => {
    expect(playerVars(1)).toEqual({ '--walk': 1, '--card': 1, '--bar': 1 });
  });
  it('starts empty', () => {
    expect(playerVars(0)).toEqual({ '--walk': 0, '--card': 0, '--bar': 0 });
  });
});

describe('player markup', () => {
  it('shows the label and the character', () => {
    const ctx = { snapshot: base, locale: 'en' } as StageContext;
    const html = renderToStaticMarkup(playerStage.Component({ ctx }));
    expect(html).toContain(stageCopy(base, 'en', 'player')['game-label']);
    expect(html).toContain('new_yellow.png');
  });
});
