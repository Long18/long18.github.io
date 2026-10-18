import { describe, expect, it } from 'vitest';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';

function dateKey(startedOn: string): string {
  return /^\d{4}$/.test(startedOn) ? `${startedOn}-00` : startedOn;
}

describe('published project order', () => {
  it('keeps one reviewed sequence in both locales', () => {
    for (const locale of ['en', 'vi'] as const) {
      const projects = loadSnapshot(locale).projects.filter((project) => project.published);
      const bySort = [...projects].sort((a, b) => a.sort - b.sort);
      const keys = bySort.map((project) => dateKey(project.started_on));
      expect(keys).toEqual([...keys].sort((a, b) => b.localeCompare(a)));
      const bySlug = new Map(projects.map((project) => [project.slug, project]));
      expect(bySlug.get('connect-music-tools')?.sort).toBe(1);
      expect(bySlug.get('melody-connect')?.sort).toBe(2);
      expect(bySlug.get('melody-connect')?.started_on).toBe('2026-10');
      expect(bySlug.get('dopameme')?.started_on).toBe('2026-07');
      expect(bySlug.get('jewel-sort')?.started_on).toBe('2026-05');
      expect(bySlug.get('jewel-sort')?.ended_on).toBe('2026-09');
      expect(bySlug.get('decor-room')?.started_on).toBe('2025-09');
      expect(bySlug.get('tap-music')?.started_on).toBe('2025-09');
      expect(bySlug.get('tap-music')?.ended_on).toBe('2026-07');
      expect(bySlug.get('word-music')?.started_on).toBe('2025-06');
      expect(bySlug.get('cat-band')?.started_on).toBe('2025-04');
      expect(bySlug.get('cat-band')?.ended_on).toBe('2025-09');
      expect(bySlug.get('singing-cats')?.started_on).toBe('2025-01');
      expect(bySlug.get('singing-cats')?.ended_on).toBe('2025-08');
      expect(bySlug.get('lijiang-trip')?.sort).toBe(8);
      expect(bySlug.get('fairpay')?.sort).toBe(10);
      expect((bySlug.get('cat-band')?.sort ?? 0) < (bySlug.get('singing-cats')?.sort ?? 0)).toBe(true);
      expect(bySlug.has('melody-match')).toBe(false);
      expect(bySlug.has('juicy-blast')).toBe(false);
      // The owner removed hexa-block-away from production on 2026-11-24.
      expect(bySlug.has('hexa-block-away')).toBe(false);
    }
  });
});
