import { describe, expect, it } from 'vitest';

import { displayFieldBadges, emptyFields } from '../../../src/admin/overview/coming-soon';
import type { ProjectRow } from '../../../src/content/schema';

const baseProject: ProjectRow = {
  id: 'p1',
  slug: 'demo',
  title: 'Demo',
  headline: { en: 'h' },
  category_id: 'c1',
  engine: 'Unity',
  started_on: '2024-01',
  ended_on: null,
  team_size: null,
  team_note: { en: '' },
  role: { en: '' },
  summary: { en: '' },
  outcome: { en: '' },
  highlights: [],
  tech: [],
  links: { store: null, appStore: null, site: null, source: null, video: null, play: null },
  metrics: { downloads: { mode: 'live', sources: [] } },
  featured: false,
  published: true,
  sort: 1,
};

describe('emptyFields', () => {
  it('labels link gaps like Port', () => {
    expect(emptyFields('project', baseProject)).toContain('App Store link');
    expect(emptyFields('project', baseProject)).toContain('sections');
  });
});

describe('displayFieldBadges', () => {
  it('collapses long lists', () => {
    expect(displayFieldBadges(['a', 'b', 'c', 'd', 'e'])).toEqual(['5 empty']);
    expect(displayFieldBadges(['a', 'b'])).toEqual(['a', 'b']);
  });
});