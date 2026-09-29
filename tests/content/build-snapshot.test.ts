import { describe, expect, it } from 'vitest';

import { buildSnapshot, type RawContentRows } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { loadSnapshot, pickSnapshot } from '../../src/content/snapshot/load-snapshot';

describe('buildSnapshot', () => {
  it('drops unpublished projects', () => {
    const snapshot = buildSnapshot(snapshotFixture, 'en');
    expect(snapshot.projects.map((p) => p.id)).toEqual(['proj-live']);
  });

  it('falls back to English for Vietnamese when vi is missing or empty', () => {
    const vi = buildSnapshot(snapshotFixture, 'vi');
    expect(vi.profile.role).toBe('English only');
    expect(vi.siteText['gate.hold']).toBe('English only');
    expect(vi.categories[0]!.label).toBe('Bản tiếng Việt');
  });

  it('sorts rows with a sort column', () => {
    const snapshot = buildSnapshot(snapshotFixture, 'en');
    expect(snapshot.skills.map((s) => s.id)).toEqual(['skill-react', 'skill-ts']);
    expect(snapshot.categories.map((c) => c.id)).toEqual(['cat-web']);
    expect(snapshot.projects.map((p) => p.id)).toEqual(['proj-live']);
  });

  it('exposes empty sections when no page rows exist', () => {
    const snapshot = buildSnapshot(
      {
        ...snapshotFixture,
        project_section: [],
        project_block: [],
        project_media: [],
      },
      'en',
    );
    expect(snapshot.projects[0]?.sections).toEqual([]);
    expect(snapshot.projects[0]?.cover).toBeNull();
    expect(snapshot.projects[0]?.hero).toBeNull();
  });

  it('throws with table and row id on parse failure', () => {
    const bad: RawContentRows = {
      ...snapshotFixture,
      project: [
        ...snapshotFixture.project,
        {
          id: 'proj-bad',
          slug: 'bad',
          title: 'Bad',
          headline: { en: '' },
          category_id: 'cat-web',
          engine: 'X',
          started_on: '2020-01-01',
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
          published: true,
          sort: 0,
        },
      ],
    };
    expect(() => buildSnapshot(bad, 'en')).toThrow(
      'Parse failed for project row "proj-bad"',
    );
  });
});

describe('loadSnapshot', () => {
  it('returns a snapshot from the fixture when generated files are absent', () => {
    const snapshot = pickSnapshot({}, 'en');
    expect(snapshot.locale).toBe('en');
    expect(snapshot.profile.display_name).toBe('Long');
    expect(snapshot.projects).toHaveLength(1);
  });

  it('prefers a generated file when one exists', () => {
    const generated = { ...pickSnapshot({}, 'en'), projects: [] };
    expect(pickSnapshot({ './generated/en.json': generated }, 'en')).toBe(generated);
  });

  it('loads a snapshot for each locale', () => {
    expect(loadSnapshot('vi').locale).toBe('vi');
  });
});