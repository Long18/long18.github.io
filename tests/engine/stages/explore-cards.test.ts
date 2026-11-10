import { afterEach, describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { exploreCardItems } from '../../../src/engine/stages/explore/explore-card-items';
import { exploreMode, setExploreMode, subscribeExploreMode } from '../../../src/engine/stages/explore/explore-mode';

describe('explore card items', () => {
  const en = buildSnapshot(snapshotFixture, 'en');
  const vi = buildSnapshot(snapshotFixture, 'vi');
  const published = en.projects.filter((project) => project.published);

  it('makes one card per published project, newest first, and keeps each project linked', () => {
    const { items } = exploreCardItems(en, 'en');
    expect(items).toHaveLength(published.length);
    expect(new Set(items.map((item) => item.slug)).size).toBe(items.length);
    for (const item of items) {
      expect(item.href).toBe(`/projects/${item.slug}/`);
      expect(published.some((project) => project.id === item.id)).toBe(true);
    }
    const starts = items.map((item) => published.find((project) => project.id === item.id)!.started_on);
    expect(starts).toEqual([...starts].sort((a, b) => b.localeCompare(a)));
  });

  it('prefixes the Vietnamese pages and orders the categories the suits follow', () => {
    const { items, order } = exploreCardItems(vi, 'vi');
    expect(items.every((item) => item.href.startsWith('/vi/projects/'))).toBe(true);
    expect(order).toEqual(vi.categories.filter((category) => category.published).sort((a, b) => a.sort - b.sort).map((category) => category.slug));
  });

  it('shows "Coming soon" for a project with no role', () => {
    const { items } = exploreCardItems({ ...en, projects: en.projects.map((project) => ({ ...project, role: '' })) }, 'en');
    expect(new Set(items.map((item) => item.role))).toEqual(new Set(['Coming soon']));
  });
});

describe('explore mode', () => {
  afterEach(() => setExploreMode('cards'));

  it('starts on the cards and tells listeners when the toggle changes it', () => {
    expect(exploreMode.current).toBe('cards');
    let calls = 0;
    const stop = subscribeExploreMode(() => calls++);
    setExploreMode('map');
    setExploreMode('map'); // no change, no call
    expect(exploreMode.current).toBe('map');
    expect(calls).toBe(1);
    stop();
    setExploreMode('cards');
    expect(calls).toBe(1);
  });
});
