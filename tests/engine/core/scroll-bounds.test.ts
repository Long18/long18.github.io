import { describe, expect, it } from 'vitest';

import { scrollBounds } from '../../../src/engine/core/scroll-bounds';
import { scaledLength, SEGMENTS, timelineLength } from '../../../src/engine/core/segments';

describe('scroll bounds', () => {
  it('scales timeline length on narrow viewports', () => {
    expect(timelineLength(false)).toBe(1118); // Zero's lengths: 175 + 250 + 325 + 368
    expect(timelineLength(true)).toBeCloseTo(782.6, 5);
  });

  it('clamps a hold stage before the next segment', () => {
    const index = SEGMENTS.findIndex((segment) => segment.id === '1');
    const { max } = scrollBounds(index, false);
    const start = scrollBounds(index, false).min;
    expect(max - start).toBeCloseTo(scaledLength(SEGMENTS[index], false), 5);
  });
});