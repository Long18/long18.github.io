import { describe, expect, it } from 'vitest';

import { stageCopy, stageRefs } from '../../src/content/stage-copy';
import { STAGES } from '../../src/content/stages';
import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';

describe('stageCopy', () => {
  it('returns approved fields for a stage', () => {
    const snapshot = buildSnapshot(snapshotFixture, 'en');
    const copy = stageCopy(snapshot, 'en', 'player');
    expect(copy.headline).toBe('I build games');
    expect(copy.statement).toContain('Game Engineer');
  });

  it('falls back to English for Vietnamese when vi is missing', () => {
    const rows = {
      ...snapshotFixture,
      site_text: [
        {
          key: 'stage.player.headline',
          value: { en: 'English headline' },
        },
      ],
    };
    const snapshot = buildSnapshot(rows, 'vi');
    expect(stageCopy(snapshot, 'vi', 'player').headline).toBe('English headline');
  });

  it('returns empty fields for an unknown stage', () => {
    const snapshot = buildSnapshot(snapshotFixture, 'en');
    expect(stageCopy(snapshot, 'en', 'missing-stage')).toEqual({});
  });
});

describe('stageRefs', () => {
  it('returns refs sorted by sort column', () => {
    const snapshot = buildSnapshot(snapshotFixture, 'en');
    const refs = stageRefs(snapshot, 'shipped', 'featured');
    expect(refs.map((r) => r.ref_id)).toEqual([
      'p1000001-0000-4000-8000-000000000001',
      'p1000002-0000-4000-8000-000000000002',
      'p1000017-0000-4000-8000-000000000017',
    ]);
  });

  it('returns empty for unknown slot', () => {
    const snapshot = buildSnapshot(snapshotFixture, 'en');
    expect(stageRefs(snapshot, 'explore', 'featured')).toEqual([]);
  });
});

describe('stage copy fixture coverage', () => {
  it('gives every scroll stage a headline in both locales', () => {
    const fixture = buildSnapshot(snapshotFixture, 'en');
    const fixtureVi = buildSnapshot(snapshotFixture, 'vi');
    for (const stage of STAGES) {
      expect(stageCopy(fixture, 'en', stage.id).headline).toBeTruthy();
      expect(stageCopy(fixtureVi, 'vi', stage.id).headline).toBeTruthy();
    }
  });
});