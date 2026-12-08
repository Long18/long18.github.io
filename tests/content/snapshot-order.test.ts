import { describe, expect, it } from 'vitest';

import type { ContentSnapshot } from '../../src/content/snapshot/build-snapshot';
import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';

// The production snapshot is gitignored (D11) and written by `pnpm content:snapshot`; the
// reviewed sequence below describes those rows, so it runs wherever that snapshot was generated.
const generated = import.meta.glob<ContentSnapshot>('../../src/content/snapshot/generated/*.json', {
  eager: true,
  import: 'default',
});
const hasProductionSnapshot = Object.keys(generated).length === 2;

function dateKey(startedOn: string): string {
  return /^\d{4}$/.test(startedOn) ? `${startedOn}-00` : startedOn;
}

function published(locale: 'en' | 'vi') {
  return loadSnapshot(locale).projects.filter((project) => project.published);
}

describe('published project order', () => {
  it('sorts newest first in both locales', () => {
    for (const locale of ['en', 'vi'] as const) {
      const keys = [...published(locale)].sort((a, b) => a.sort - b.sort).map((p) => dateKey(p.started_on));
      expect(keys).toEqual([...keys].sort((a, b) => b.localeCompare(a)));
    }
  });

  it.runIf(hasProductionSnapshot)('keeps one reviewed sequence in both locales', () => {
    for (const locale of ['en', 'vi'] as const) {
      const bySlug = new Map(published(locale).map((project) => [project.slug, project]));
      // The owner hides and shows these from the admin; their slot holds while hidden (sort 1 and 8 on 2026-12-08).
      for (const [slug, sort] of [['connect-music-tools', 1], ['lijiang-trip', 8]] as const) {
        if (bySlug.has(slug)) expect(bySlug.get(slug)?.sort).toBe(sort);
      }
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
      expect(bySlug.get('fairpay')?.sort).toBe(10);
      expect((bySlug.get('cat-band')?.sort ?? 0) < (bySlug.get('singing-cats')?.sort ?? 0)).toBe(true);
      expect(bySlug.has('melody-match')).toBe(false);
      expect(bySlug.has('juicy-blast')).toBe(false);
      // The owner removed hexa-block-away from production on 2026-11-24.
      expect(bySlug.has('hexa-block-away')).toBe(false);
    }
  });
});
