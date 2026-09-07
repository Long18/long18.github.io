import { describe, expect, it } from 'vitest';

import { createRig } from '../../../src/engine/camera/rig';

describe('createRig', () => {
  it('starts at zero offset', () => {
    const rig = createRig({ timeConstant: 0.12, maxOffset: 0.18, reducedMotion: false });
    expect(rig.step(1 / 60, 0)).toEqual({ x: 0, y: 0 });
  });

  it('returns zero when reduced motion is on', () => {
    const rig = createRig({ timeConstant: 0.12, maxOffset: 0.18, reducedMotion: true });
    rig.setPointer(1, -1);
    expect(rig.step(1 / 60, 0)).toEqual({ x: 0, y: 0 });
  });

  it('clamps pointer input to -1..1', () => {
    const rig = createRig({ timeConstant: 0.001, maxOffset: 1, reducedMotion: false });
    rig.setPointer(2, -3);
    const out = rig.step(1, 0);
    expect(out.x).toBeCloseTo(1, 5);
    expect(out.y).toBeCloseTo(-1, 5);
  });

  it('smooths toward the pointer with the time constant', () => {
    const rig = createRig({ timeConstant: 0.12, maxOffset: 1, reducedMotion: false });
    rig.setPointer(1, 0);
    const dt = 1 / 60;
    const k = 1 - Math.exp(-dt / 0.12);
    expect(rig.step(dt, 0).x).toBeCloseTo(k, 5);
  });

  it('scales output by maxOffset', () => {
    const rig = createRig({ timeConstant: 0.001, maxOffset: 0.18, reducedMotion: false });
    rig.setPointer(1, 1);
    const out = rig.step(1, 0);
    expect(out.x).toBeCloseTo(0.18, 5);
    expect(out.y).toBeCloseTo(0.18, 5);
  });

  it('keeps influence at 1 until local progress 0.85', () => {
    const rig = createRig({ timeConstant: 0.001, maxOffset: 1, reducedMotion: false });
    rig.setPointer(1, 0);
    rig.step(1, 0);
    const at85 = rig.step(0, 0.85);
    expect(at85.x).toBeCloseTo(1, 5);
  });

  it('falls off linearly from 0.85 to 1', () => {
    const rig = createRig({ timeConstant: 0.001, maxOffset: 1, reducedMotion: false });
    rig.setPointer(1, 0);
    rig.step(1, 0);
    const mid = rig.step(0, 0.925);
    expect(mid.x).toBeCloseTo(0.5, 5);
    const end = rig.step(0, 1);
    expect(end.x).toBeCloseTo(0, 5);
  });

  it('does not advance smoothing when dt is zero', () => {
    const rig = createRig({ timeConstant: 0.12, maxOffset: 1, reducedMotion: false });
    rig.setPointer(1, 0);
    const first = rig.step(1 / 60, 0);
    const again = rig.step(0, 0);
    expect(again).toEqual(first);
  });
});