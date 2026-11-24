import { describe, expect, it } from 'vitest';

import { demoAngle, demoTrail } from '../../src/hud/zero-ring';

describe('Zero circle hint', () => {
  it('turns once in 2 s, then waits 2 s', () => {
    expect(demoAngle(0)).toBe(0);
    expect(demoAngle(1)).toBeCloseTo(Math.PI);
    expect(demoAngle(2)).toBeCloseTo(Math.PI * 2);
    expect(demoAngle(3.5)).toBeCloseTo(Math.PI * 2);
    expect(demoAngle(5)).toBeCloseTo(Math.PI * 3);
  });
  it('trails what it swept in the last 2 s, up to a full turn', () => {
    expect(demoTrail(1)).toBeCloseTo(180);
    expect(demoTrail(2)).toBeCloseTo(360);
    expect(demoTrail(3)).toBeCloseTo(180);
    expect(demoTrail(4)).toBeCloseTo(0);
  });
});
