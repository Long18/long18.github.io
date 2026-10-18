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
  it('stands the trio on the pedestal top, not sunk into it', () => {
    for (const i of [0, 1, 2] as const) expect(pressTrioWorld(i).y).toBeCloseTo(PRESS_PEDESTAL.height / 2, 5);
  });
  it('keeps trio bodies apart so they do not cut into each other', () => {
    const slots = [pressTrioWorld(0), pressTrioWorld(1), pressTrioWorld(2)];
    for (let i = 0; i < slots.length; i += 1) {
      for (let j = i + 1; j < slots.length; j += 1) {
        expect(Math.hypot(slots[i].x - slots[j].x, slots[i].z - slots[j].z)).toBeGreaterThan(1.42);
      }
    }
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
  it('spaces crowd ranks on the arc without overlapping slots', () => {
    const leftRanks = [0, 1, 2, 3, 4].map((r) => pressCrowdWorld('left', r, r % 2));
    const rightRanks = [0, 1, 2, 3, 4].map((r) => pressCrowdWorld('right', r, r % 2));
    const minGap = 0.85;
    const dist = (a: { x: number; z: number }, b: { x: number; z: number }) =>
      Math.hypot(a.x - b.x, a.z - b.z);
    for (let i = 0; i < leftRanks.length; i += 1) {
      for (let j = i + 1; j < leftRanks.length; j += 1) {
        expect(dist(leftRanks[i], leftRanks[j])).toBeGreaterThan(minGap);
      }
    }
    for (let i = 0; i < rightRanks.length; i += 1) {
      for (let j = i + 1; j < rightRanks.length; j += 1) {
        expect(dist(rightRanks[i], rightRanks[j])).toBeGreaterThan(minGap);
      }
    }
  });
});