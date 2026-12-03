import { describe, expect, it } from 'vitest';

import { skinBlend } from '../../../src/engine/world/zero/zero-skin';

describe('skinBlend', () => {
  const keys = [0, 0.2, 0.6, 1];
  it('holds the first and last cell outside the keys', () => {
    expect(skinBlend(keys, -0.1)).toEqual([0, 0]);
    expect(skinBlend(keys, 1.2)).toEqual([3, 0]);
  });
  it('cross-fades inside a segment instead of snapping at its middle', () => {
    const [i, mix] = skinBlend(keys, 0.5);
    expect(i).toBe(1);
    expect(mix).toBeCloseTo(0.75);
    expect(skinBlend(keys, 0.2)).toEqual([1, 0]);
  });
});
