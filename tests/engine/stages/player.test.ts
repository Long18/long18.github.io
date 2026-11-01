import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { playerData, playerProfile } from '../../../src/engine/stages/player/player-data';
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

describe('playerProfile', () => {
  const game = { ...base.categories[0], id: 'cat-game', slug: 'game' };
  const project = (id: string, category_id: string, published: boolean) => ({ ...base.projects[0], id, category_id, published });
  const snap = {
    ...base,
    categories: [...base.categories, game],
    projects: [project('a', 'cat-game', true), project('b', 'cat-game', false), project('c', base.categories[0].id, true)],
    experience: [
      { ...base.experience[0], id: 'old', company: 'Old Co', started_on: '2018-01-01' },
      { ...base.experience[0], id: 'new', company: 'New Co', started_on: '2022-01-01' },
    ],
  };
  it('counts published game projects, skills, latest studio and top skills', () => {
    const p = playerProfile(snap, TODAY);
    expect(p).toMatchObject({ years: 8, shipped: 1, skills: base.skills.length, studio: 'New Co', name: base.profile.display_name });
    expect(p.orbit.length).toBeGreaterThan(0);
    expect(p.orbit.length).toBeLessThanOrEqual(5);
  });
  it('is empty-safe', () => {
    expect(playerProfile({ ...base, experience: [], projects: [] }, TODAY)).toMatchObject({ studio: '', shipped: 0, years: 0 });
  });
});

describe('playerVars', () => {
  it('ends with walk, card and bar complete', () => {
    expect(playerVars(1)).toMatchObject({ '--walk': 1, '--card': 1, '--bar': 1 });
  });
  it('starts empty', () => {
    expect(playerVars(0)).toMatchObject({ '--walk': 0, '--card': 0, '--bar': 0 });
  });
});

describe('player markup', () => {
  it('exposes only a light DOM shell for the world set', () => {
    const ctx = { snapshot: base, locale: 'en' } as StageContext;
    const html = renderToStaticMarkup(playerStage.Component({ ctx }));
    expect(html).toContain('player');
    expect(html).not.toContain('player__coin');
    expect(html).not.toContain('data-actor-anchor');
    expect(html).not.toContain('new_yellow');
  });
});