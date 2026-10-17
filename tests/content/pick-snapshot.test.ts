import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { pickSnapshot } from '../../src/content/snapshot/load-snapshot';

describe('pickSnapshot', () => {
  it('fills the explore map fields of a snapshot written before they existed', () => {
    const old: Partial<ReturnType<typeof buildSnapshot>> = { ...buildSnapshot(snapshotFixture, 'en') };
    delete old.exploreMap;
    delete old.explorePins;
    const picked = pickSnapshot({ './generated/en.json': old as never }, 'en');
    expect(picked.exploreMap).toBeNull();
    expect(picked.explorePins).toEqual([]);
    expect(picked.projects.length).toBe(old.projects?.length);
  });
});
