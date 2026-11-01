import { describe, expect, it } from 'vitest';

import { createDropBodies, dropsAsleep, stepDrops } from '../../../../src/engine/world/loader-game/loader-physics';

const R = 0.36;
const run = (b: ReturnType<typeof createDropBodies>, n: number, steps: number, solids = [] as { x: number; z: number; r: number }[]) => {
  for (let i = 0; i < steps; i += 1) stepDrops(b, n, 1 / 60, R, solids);
};

describe('loader drop physics', () => {
  it('falls, bounces and comes to rest on the ground', () => {
    const b = createDropBodies(2);
    b.y[0] = 7;
    let bounces = 0;
    let wasDown = false;
    for (let i = 0; i < 600; i += 1) {
      stepDrops(b, 1, 1 / 60, R, []);
      if (b.vy[0]! < 0) wasDown = true;
      if (wasDown && b.vy[0]! > 0) {
        bounces += 1;
        wasDown = false;
      }
    }
    expect(bounces).toBeGreaterThan(0);
    expect(b.y[0]).toBe(0);
    expect(dropsAsleep(b, 1)).toBe(true);
  });
  it('slows sideways motion on the ground', () => {
    const b = createDropBodies(1);
    b.vx[0] = 3;
    run(b, 1, 120);
    expect(b.vx[0]).toBe(0);
    expect(b.x[0]).toBeGreaterThan(0);
  });
  it('never lets a body settle inside a solid circle', () => {
    const b = createDropBodies(1);
    b.x[0] = 0.5;
    b.y[0] = 3;
    run(b, 1, 300, [{ x: 0, z: 0, r: 2 }]);
    expect(Math.hypot(b.x[0]!, b.z[0]!)).toBeGreaterThanOrEqual(2 + R - 1e-3);
  });
  it('separates two bodies on the ground to at least two radii', () => {
    const b = createDropBodies(2);
    b.x[1] = 0.1;
    run(b, 2, 30);
    expect(Math.hypot(b.x[0]! - b.x[1]!, b.z[0]! - b.z[1]!)).toBeGreaterThanOrEqual(2 * R - 1e-3);
  });
  it('lets a high falling body pass a resting one without a shove', () => {
    const b = createDropBodies(2);
    b.y[0] = 6;
    b.x[1] = 0.05;
    stepDrops(b, 2, 1 / 60, R, []);
    expect(b.x[1]).toBeCloseTo(0.05, 5);
  });
});
