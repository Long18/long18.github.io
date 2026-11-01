import { describe, expect, it } from 'vitest';

import { pickSphere } from '../../../../src/engine/world/loader-game/loader-pick';

const f = (...v: number[]) => Float32Array.from(v);
const ray = { ox: 0, oy: 1, oz: 10, dx: 0, dy: 0, dz: -2 };

describe('pickSphere', () => {
  it('hits the nearest sphere on the ray', () => {
    expect(pickSphere(ray, f(0, 0), f(0, 0), f(0, 5), 2, 1, 0.5)).toBe(1);
  });
  it('misses when the ray passes outside the radius', () => {
    expect(pickSphere(ray, f(2), f(0), f(0), 1, 1, 0.5)).toBe(-1);
  });
  it('ignores spheres behind the origin', () => {
    expect(pickSphere(ray, f(0), f(0), f(20), 1, 1, 0.5)).toBe(-1);
  });
  it('lifts the sphere centre above the feet', () => {
    expect(pickSphere(ray, f(0), f(0), f(0), 1, 1, 0.3)).toBe(0);
    expect(pickSphere(ray, f(0), f(0), f(0), 1, 0, 0.3)).toBe(-1);
  });
});
