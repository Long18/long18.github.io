import { describe, expect, it } from 'vitest';

import { computeOverviewCounts, projectsTrend } from '../../../src/admin/overview/overview-counts';
import type { ProjectRow } from '../../../src/content/schema';

const project = (partial: Partial<ProjectRow> & Pick<ProjectRow, 'id' | 'title' | 'slug'>): ProjectRow => ({
  headline: { en: 'h', vi: 'v' },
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
  ...partial,
});

describe('computeOverviewCounts', () => {
  it('counts featured and draft trends', () => {
    const counts = computeOverviewCounts({
      projects: [
        project({ id: '1', title: 'A', slug: 'a', published: true, featured: true }),
        project({ id: '2', title: 'B', slug: 'b', published: false }),
      ],
      categories: [{ id: 'c1', slug: 'game', label: { en: 'G', vi: 'G' }, sort: 1, published: true }],
      profile: [
        {
          id: 'p1',
          display_name: 'Profile',
          full_name: 'Profile',
          role: { en: 'r', vi: '' },
          location: { en: 'l', vi: 'l' },
          statement: { en: 's', vi: 's' },
          email: 'a@b.c',
          links: [],
          avatar_path: null,
          resume_path: null,
          resume_url: null,
        },
      ],
      experience: [],
      education: [],
      skills: [],
      siteText: [],
    });
    expect(counts.featuredOnStage2).toBe(1);
    expect(counts.projectsTotal).toBe(2);
    expect(projectsTrend(counts.projectsPublished, counts.projectsTotal)).toEqual({
      text: '1 drafts',
      tone: 'down',
    });
  });
});