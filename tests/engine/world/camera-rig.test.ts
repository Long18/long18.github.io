import { describe, expect, it } from 'vitest';

import { applyRig, easeAt60, pointerInfluence } from '../../../src/engine/world/camera-rig';
import type { CameraShot } from '../../../src/engine/world/camera-shot';

const SHOT: CameraShot = { position: [10, 5, 8], target: [0, 1, 0], fov: 40 };

describe('pointerInfluence', () => {
  it('stays full except hold-end stages over 0.85..1', () => {
    expect(pointerInfluence('press-start', 0.9, false, false)).toBe(1);
    expect(pointerInfluence('player', 1, false, false)).toBe(1);
    expect(pointerInfluence('shipped', 0.8, false, false)).toBe(1);
    expect(pointerInfluence('shipped', 0.92, false, false)).toBeCloseTo(0.533, 2);
    expect(pointerInfluence('stack', 1, false, false)).toBe(0);
  });

  it('is zero under reduced motion or coarse pointers', () => {
    expect(pointerInfluence('player', 0, true, false)).toBe(0);
    expect(pointerInfluence('player', 0, false, true)).toBe(0);
  });
});

describe('applyRig', () => {
  it('offsets x and y and keeps target', () => {
    const out: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 0 };
    applyRig(SHOT, { x: 1, y: 0.5 }, 1, out);
    expect(out.position[0]).toBeCloseTo(10 + 0.35);
    expect(out.position[1]).toBeCloseTo(5 - 0.35 * 0.6 * 0.5);
    expect(out.position[2]).toBe(8);
    expect(out.target).toEqual(SHOT.target);
    expect(out.fov).toBe(40);
  });
});

describe('easeAt60', () => {
  it('is smaller at shorter dt', () => {
    expect(easeAt60(0.08, 1 / 60)).toBeCloseTo(0.08, 5);
    expect(easeAt60(0.08, 1 / 120)).toBeLessThan(0.08);
  });
});