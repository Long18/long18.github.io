import { describe, expect, it } from 'vitest';

import {
  PRESS_PEDESTAL,
  pressCrowdWorld,
  pressTrioWorld,
} from '../../../../src/engine/world/sets/press-start/press-start-layout';

describe('press-start layout', () => {
  it('keeps the trio on the pedestal close to the origin', () => {
    const slots = [pressTrioWorld(0), pressTrioWorld(1), pressTrioWorld(2)];
    for (const s of slots) {
      expect(Math.hypot(s.x, s.z)).toBeLessThan(PRESS_PEDESTAL.radius * 1.2);
    }
    expect(slots[1].x).toBeCloseTo(0, 5);
  });
  it('places the crowd outside the pedestal radius', () => {
    const left = pressCrowdWorld('left', 0, 0);
    const right = pressCrowdWorld('right', 1, 1);
    expect(Math.hypot(left.x, left.z)).toBeGreaterThan(PRESS_PEDESTAL.radius * 2);
    expect(Math.hypot(right.x, right.z)).toBeGreaterThan(PRESS_PEDESTAL.radius * 2);
    // The arc flanks the pedestal: one side per half of the frame.
    expect(left.x).toBeLessThan(-PRESS_PEDESTAL.radius);
    expect(right.x).toBeGreaterThan(PRESS_PEDESTAL.radius);
  });
});