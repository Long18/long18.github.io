import { describe, expect, it } from 'vitest';

import { shelfBoardX, shippedCrowdX } from '../../../../src/engine/world/sets/shipped/shipped-shelf-layout';

describe('shipped shelf layout', () => {
  it('centres boards on the plank', () => {
    const xs = [0, 1, 2].map((i) => shelfBoardX(i, 3));
    expect(xs[1]! - xs[0]!).toBeCloseTo(xs[2]! - xs[1]!);
    expect((xs[0]! + xs[2]!) / 2).toBeCloseTo(0, 5);
  });

  it('keeps crowd spots separated', () => {
    const xs = [0, 1, 2, 3, 4, 5].map((i) => shippedCrowdX(i, 3));
    for (let i = 1; i < xs.length; i += 1) expect(xs[i]! - xs[i - 1]!).toBeGreaterThanOrEqual(0.7);
  });
});