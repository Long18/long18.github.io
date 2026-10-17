import { describe, expect, it } from 'vitest';

import { basinCoinPose } from '../../../../src/engine/world/sets/stack/stack-basin-layout';

describe('stack basin layout', () => {
  it('places each coin in the basin with stable seeded tilt', () => {
    const a = basinCoinPose(4);
    const b = basinCoinPose(4);
    expect(b.x).toBe(a.x);
    expect(b.rz).toBe(a.rz);
    expect(Math.hypot(a.x, a.z)).toBeLessThan(1.2);
  });

  it('stacks higher rows slightly above the rim', () => {
    const low = basinCoinPose(0);
    const high = basinCoinPose(12);
    expect(high.y).toBeGreaterThan(low.y);
  });
});