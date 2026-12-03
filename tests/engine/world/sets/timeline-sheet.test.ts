import { describe, expect, it } from 'vitest';

import { sheetOpacity } from '../../../../src/engine/world/sets/timeline/timeline-sheet';

describe('timeline white sheet: cloud cover while the card floor is behind', () => {
  it('stays fully opaque through the first part of the stage, however long the visitor waits', () => {
    expect(sheetOpacity(0, false)).toBe(1);
    expect(sheetOpacity(0.3, false)).toBe(1);
  });

  it('clears only near the end, so the floor is hidden for most of the scroll', () => {
    expect(sheetOpacity(0.9, false)).toBe(0);
    expect(sheetOpacity(0.6, false)).toBeGreaterThan(0);
    expect(sheetOpacity(0.6, false)).toBeLessThan(1);
  });

  it('is clear under reduced motion, as before', () => {
    expect(sheetOpacity(0, true)).toBe(0);
  });
});
