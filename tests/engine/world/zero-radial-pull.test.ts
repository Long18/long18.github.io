import { describe, expect, it } from 'vitest';

import { radialPullAlpha, STAGE2_RADIAL_PULL } from '../../../src/engine/world/zero/zero-radial-pull';

describe("Zero's stage 2 radial pull", () => {
  const a = (u: number, v: number) => radialPullAlpha(STAGE2_RADIAL_PULL, u, v);
  it('is dark in the bottom corners and nearly clear along the top', () => {
    expect(a(0, 1)).toBeCloseTo(1, 1);
    expect(a(1, 1)).toBeCloseTo(1, 1);
    expect(a(0.5, 0)).toBeLessThan(0.01);
    expect(a(0, 0)).toBeLessThan(0.05);
  });
  it('keeps the centre clear and the bottom centre partly dark', () => {
    expect(a(0.5, 0.5)).toBe(0);
    expect(a(0.5, 1)).toBeCloseTo(0.35 * (1 - Math.exp(-2)), 3);
  });
});
