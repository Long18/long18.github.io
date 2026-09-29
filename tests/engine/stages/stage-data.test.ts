import { describe, expect, it } from 'vitest';

import { buildSnapshot, type RawContentRows } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { STAGES } from '../../../src/content/stages';
import {
  stageDataExplore,
  stageDataShipped,
  stageDataStack,
  stageDataTimeline,
} from '../../../src/engine/stages/stage-data';
import { stageViewFactories } from '../../../src/engine/stages/stage-registry';

const fixtureSnapshot = buildSnapshot(snapshotFixture, 'en');

const orderedRows: RawContentRows = {
  ...snapshotFixture,
  category: [
    {
      id: 'cat-game',
      slug: 'game',
      label: { en: 'Game', vi: 'Game' },
      sort: 1,
      published: true,
    },
    {
      id: 'cat-web',
      slug: 'web',
      label: { en: 'Web', vi: 'Web' },
      sort: 2,
      published: true,
    },
  ],
  project: [
    {
      id: 'p-first',
      slug: 'first',
      title: 'First',
      headline: { en: 'First' },
      category_id: 'cat-game',
      engine: 'Unity',
      started_on: '2024-01-01',
      ended_on: null,
      team_size: 1,
      team_note: { en: '' },
      role: { en: '' },
      summary: { en: '' },
      outcome: { en: '' },
      highlights: [],
      tech: [],
      links: { store: null, site: null, source: null, video: null },
      metrics: { downloads: { mode: 'live', sources: [] } },
      featured: true,
      published: true,
      sort: 2,
    },
    {
      id: 'p-second',
      slug: 'second',
      title: 'Second',
      headline: { en: 'Second' },
      category_id: 'cat-web',
      engine: 'React',
      started_on: '2023-01-01',
      ended_on: null,
      team_size: 1,
      team_note: { en: '' },
      role: { en: '' },
      summary: { en: '' },
      outcome: { en: '' },
      highlights: [],
      tech: [],
      links: { store: null, site: null, source: null, video: null },
      metrics: { downloads: { mode: 'live', sources: [] } },
      featured: false,
      published: true,
      sort: 1,
    },
    {
      id: 'p-draft',
      slug: 'draft',
      title: 'Draft',
      headline: { en: 'Draft' },
      category_id: 'cat-web',
      engine: 'Unity',
      started_on: '2022-01-01',
      ended_on: null,
      team_size: null,
      team_note: { en: '' },
      role: { en: '' },
      summary: { en: '' },
      outcome: { en: '' },
      highlights: [],
      tech: [],
      links: { store: null, site: null, source: null, video: null },
      metrics: { downloads: { mode: 'live', sources: [] } },
      featured: false,
      published: false,
      sort: 0,
    },
  ],
  skill: [
    {
      id: 'sk-a',
      name: 'Alpha',
      group: 'engine',
      icon: 'unity',
      icon_path: null,
      mark: null,
      featured: true,
      sort: 1,
    },
    {
      id: 'sk-b',
      name: 'Beta',
      group: 'language',
      icon: null,
      icon_path: null,
      mark: 'B',
      featured: false,
      sort: 2,
    },
  ],
  experience: [
    {
      id: 'ex-a',
      company: 'A Co',
      role: { en: 'Role A' },
      started_on: '2020-01-01',
      ended_on: null,
      summary: { en: '' },
      highlights: [],
      tech: [],
      sort: 2,
    },
    {
      id: 'ex-b',
      company: 'B Co',
      role: { en: 'Role B' },
      started_on: '2019-01-01',
      ended_on: null,
      summary: { en: '' },
      highlights: [],
      tech: [],
      sort: 1,
    },
  ],
  stage_content: [
    {
      stage_id: 'shipped',
      slot: 'featured',
      ref_table: 'project',
      ref_id: 'p-second',
      sort: 1,
    },
    {
      stage_id: 'shipped',
      slot: 'featured',
      ref_table: 'project',
      ref_id: 'missing-project',
      sort: 2,
    },
    {
      stage_id: 'shipped',
      slot: 'featured',
      ref_table: 'project',
      ref_id: 'p-first',
      sort: 3,
    },
    {
      stage_id: 'stack',
      slot: 'coins',
      ref_table: 'skill',
      ref_id: 'sk-b',
      sort: 1,
    },
    {
      stage_id: 'stack',
      slot: 'coins',
      ref_table: 'skill',
      ref_id: 'missing-skill',
      sort: 2,
    },
    {
      stage_id: 'stack',
      slot: 'coins',
      ref_table: 'skill',
      ref_id: 'sk-a',
      sort: 3,
    },
    {
      stage_id: 'timeline',
      slot: 'entries',
      ref_table: 'experience',
      ref_id: 'ex-b',
      sort: 1,
    },
    {
      stage_id: 'timeline',
      slot: 'entries',
      ref_table: 'experience',
      ref_id: 'missing-exp',
      sort: 2,
    },
    {
      stage_id: 'timeline',
      slot: 'entries',
      ref_table: 'experience',
      ref_id: 'ex-a',
      sort: 3,
    },
  ],
};

const orderedSnapshot = buildSnapshot(orderedRows, 'en');

describe('stageData from snapshot', () => {
  it('shipped keeps resolved featured refs in stage_content order', () => {
    const data = stageDataShipped(orderedSnapshot);
    expect(data.featuredRefs?.map((ref) => ref.ref_id)).toEqual(['p-second', 'p-first']);
  });

  it('stack keeps resolved coins in stage_content order', () => {
    const data = stageDataStack(orderedSnapshot);
    expect(data.coins.map((coin) => coin.id)).toEqual(['sk-b', 'sk-a']);
    expect(data.coins.find((coin) => coin.id === 'sk-a')?.icon).toBe('unity');
  });

  it('timeline counts resolved experience entries and years from the snapshot', () => {
    const data = stageDataTimeline(orderedSnapshot);
    expect(data.entryCount).toBeGreaterThanOrEqual(2);
    expect(data.entryYears?.length).toBeGreaterThanOrEqual(2);
  });

  it('timeline registry data includes entry years from the snapshot', () => {
    const data = stageDataTimeline(orderedSnapshot);
    expect(data.entryYears?.length).toBeGreaterThan(0);
    expect(data.entryCount).toBeGreaterThanOrEqual(data.entryYears?.length ?? 0);
  });

  it('explore lists every published project sorted by sort', () => {
    const data = stageDataExplore(orderedSnapshot);
    expect(data.markers.map((marker) => marker.id)).toEqual(['p-second', 'p-first']);
    expect(data.markers[0]?.category).toBe('web');
    expect(data.markers[1]?.category).toBe('game');
  });

  it('fixture snapshot explore uses published projects only', () => {
    const data = stageDataExplore(fixtureSnapshot);
    expect(data.markers).toHaveLength(1);
    expect(data.markers[0]?.id).toBe('proj-live');
  });
});

describe('stageViewFactories', () => {
  it('defines a factory for every stage id', () => {
    for (const stage of STAGES) {
      expect(typeof stageViewFactories[stage.id]).toBe('function');
    }
  });
});