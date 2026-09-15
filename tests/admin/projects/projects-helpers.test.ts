import { describe, expect, it } from 'vitest';

import {
  countMovedRows,
  filterByCategory,
  moveRowId,
  parseMetricsJson,
  parseProjectsTab,
  projectYear,
} from '../../../src/admin/projects/projects-helpers';
import type { ProjectRow } from '../../../src/content/schema';

const sampleProject = (overrides: Partial<ProjectRow> = {}): ProjectRow => ({
  id: 'p1',
  slug: 'sample',
  title: 'Sample',
  headline: { en: 'H' },
  category_id: 'c1',
  engine: 'Unity',
  started_on: '2021-06-01',
  ended_on: '2023-01-01',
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
  published: true,
  sort: 1,
  ...overrides,
});

describe('projects helpers', () => {
  it('parses tab query', () => {
    expect(parseProjectsTab(null)).toBe('projects');
    expect(parseProjectsTab('categories')).toBe('categories');
  });

  it('formats project years', () => {
    expect(projectYear(sampleProject())).toBe('2021–2023');
    expect(projectYear(sampleProject({ ended_on: null }))).toBe('2021–present');
  });

  it('filters rows by category', () => {
    const rows = [sampleProject({ id: 'a', category_id: 'c1' }), sampleProject({ id: 'b', category_id: 'c2' })];
    expect(filterByCategory(rows, 'c1').map((r) => r.id)).toEqual(['a']);
  });

  it('counts moved rows and moves ids', () => {
    const before = ['a', 'b', 'c'];
    const after = moveRowId(before, 'c', -1);
    expect(after).toEqual(['a', 'c', 'b']);
    expect(countMovedRows(before, after)).toBe(2);
  });

  it('parses metrics JSON', () => {
    const ok = parseMetricsJson(JSON.stringify({ downloads: { mode: 'live', sources: [] } }));
    expect(ok.ok).toBe(true);
    expect(parseMetricsJson('{').ok).toBe(false);
  });
});