import { describe, expect, it } from 'vitest';

import { createLoaderDrops, DROP_CAP } from '../../../../src/engine/world/loader-game/loader-drops';

const settle = (d: ReturnType<typeof createLoaderDrops>) => {
  for (let i = 0; i < 600; i += 1) d.step(1 / 60);
};

describe('loader drops', () => {
  it('cycles colours yellow, blue, red and caps at twelve, replacing the oldest', () => {
    const d = createLoaderDrops();
    for (let i = 0; i < 14; i += 1) d.drop(i - 7);
    expect(d.count).toBe(DROP_CAP);
    expect([0, 1, 2, 3].map((i) => d.colorOf(i))).toEqual(['yellow', 'blue', 'red', 'yellow']);
  });
  it('lands everyone on the ground, outside the pedestal and apart', () => {
    const d = createLoaderDrops();
    for (let i = 0; i < 8; i += 1) d.drop(i % 2 === 0 ? 0.2 : -0.3);
    settle(d);
    const { x, y, z } = d.bodies;
    for (let i = 0; i < d.count; i += 1) {
      expect(y[i]).toBe(0);
      expect(Math.hypot(x[i]!, z[i]!)).toBeGreaterThan(1.9);
    }
  });
  it('picks a resting person under a ray and bounces it', () => {
    const d = createLoaderDrops();
    const slot = d.drop(5);
    settle(d);
    const { x, z } = d.bodies;
    const ray = { ox: x[slot]!, oy: 0.6, oz: z[slot]! + 10, dx: 0, dy: 0, dz: -1 };
    expect(d.pick(ray)).toBe(slot);
    d.bounce(slot);
    d.step(0.1);
    expect(d.bodies.y[slot]).toBeGreaterThan(0);
  });
  it('sleeps once settled and wakes on a drop', () => {
    const d = createLoaderDrops();
    d.drop(4);
    settle(d);
    const before = d.bodies.x[0];
    d.step(1);
    expect(d.bodies.x[0]).toBe(before);
    d.drop(-4);
    d.step(0.2);
    expect(d.bodies.y[1]).toBeLessThan(7);
  });
});
