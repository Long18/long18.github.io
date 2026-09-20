import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import {
  EXPLORE_GRID_COLUMNS,
  exploreCategoryChips,
  filterExploreByCategory,
  moveGridFocusIndex,
  publishedExploreProjects,
  shouldCloseExploreCard,
  wrapDeckIndex,
} from '../../../src/panels/explore/explore-projects';

describe('explore-projects helpers', () => {
  const enSnapshot = buildSnapshot(snapshotFixture, 'en');

  it('lists every published project', () => {
    const published = publishedExploreProjects(enSnapshot);
    const expected = enSnapshot.projects.filter((p) => p.published);
    expect(published).toHaveLength(expected.length);
    expect(published.map((p) => p.id).sort()).toEqual(
      expected.map((p) => p.id).sort(),
    );
  });

  it('filters by category', () => {
    const all = publishedExploreProjects(enSnapshot);
    const filtered = filterExploreByCategory(all, 'cat-web');
    expect(filtered.every((p) => p.category_id === 'cat-web')).toBe(true);
  });

  it('builds chips only for categories with projects', () => {
    const projects = publishedExploreProjects(enSnapshot);
    const chips = exploreCategoryChips(enSnapshot, projects);
    expect(chips.length).toBeGreaterThan(0);
    expect(chips[0]?.count).toBeGreaterThan(0);
  });

  it('moves grid focus with arrow keys', () => {
    const total = 6;
    const cols = EXPLORE_GRID_COLUMNS;
    expect(moveGridFocusIndex(0, total, cols, 'ArrowRight')).toBe(1);
    expect(moveGridFocusIndex(0, total, cols, 'ArrowDown')).toBe(cols);
    expect(moveGridFocusIndex(cols, total, cols, 'ArrowUp')).toBe(0);
  });

  it('wraps deck index', () => {
    expect(wrapDeckIndex(0, -1, 3)).toBe(2);
    expect(wrapDeckIndex(2, 1, 3)).toBe(0);
  });

  it('closes the card on Escape', () => {
    expect(shouldCloseExploreCard('Escape')).toBe(true);
    expect(shouldCloseExploreCard('Enter')).toBe(false);
  });
});