import { describe, expect, it } from 'vitest';

import type { ProjectBlockRow } from '../../../src/content/schema';
import {
  blocksForSection,
  moveBlockBetweenSections,
  swapSortNeighbors,
} from '../../../src/admin/sections/section-reorder';

const block = (over: Partial<ProjectBlockRow> = {}): ProjectBlockRow => ({
  id: over.id ?? 'b1',
  section_id: over.section_id ?? 's1',
  kind: 'text',
  heading: null,
  body: null,
  items: [],
  width: null,
  arrangement: null,
  motion: null,
  sort: over.sort ?? 1,
  ...over,
});

describe('section-reorder', () => {
  it('swaps sort with the neighbor', () => {
    const rows = [
      { id: 'a', sort: 1 },
      { id: 'b', sort: 2 },
      { id: 'c', sort: 3 },
    ];
    const swapped = swapSortNeighbors(rows, 'b', 'up');
    expect(swapped).toEqual(
      expect.arrayContaining([
        { id: 'a', sort: 2 },
        { id: 'b', sort: 1 },
      ]),
    );
  });

  it('lists blocks in a section by sort', () => {
    const list = blocksForSection(
      [
        block({ id: 'b2', sort: 2 }),
        block({ id: 'b3', section_id: 's2' }),
        block({ id: 'b1', sort: 1 }),
      ],
      's1',
    );
    expect(list.map((b) => b.id)).toEqual(['b1', 'b2']);
  });

  it('moves a block to another section at the end', () => {
    const moved = moveBlockBetweenSections(
      [block({ id: 'b1', sort: 1 }), block({ id: 'b2', section_id: 's2', sort: 1 })],
      'b1',
      's2',
    );
    const onS2 = blocksForSection(moved, 's2');
    expect(onS2.map((b) => b.id)).toEqual(['b2', 'b1']);
    expect(onS2[1]?.sort).toBeGreaterThan(onS2[0]!.sort);
  });
});