import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Experience } from '../../../src/engine/core/experience';
import { stepVelocity, VELOCITY_REF_VH_S, velocityVar } from '../../../src/engine/core/scroll-velocity';

describe('stepVelocity', () => {
  it('moves toward the instant speed, smoothed', () => {
    const v = stepVelocity(0, 1, 1000 / 60); // 1 vh in one frame = 60 vh/s
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(60);
  });

  it('decays to zero when the scroll stops', () => {
    let v = 50;
    for (let i = 0; i < 120; i += 1) v = stepVelocity(v, 0, 1000 / 60);
    expect(Math.abs(v)).toBeLessThan(0.1);
  });

  it('keeps its sign and ignores a zero frame time', () => {
    expect(stepVelocity(0, -2, 16.7)).toBeLessThan(0);
    expect(stepVelocity(7, 5, 0)).toBe(7);
  });
});

describe('velocityVar', () => {
  it('normalises to -1..1', () => {
    expect(velocityVar(0)).toBe(0);
    expect(velocityVar(VELOCITY_REF_VH_S / 2)).toBeCloseTo(0.5);
    expect(velocityVar(1e6)).toBe(1);
    expect(velocityVar(-1e6)).toBe(-1);
  });
});

function runningExperience(): Experience {
  const exp = new Experience('high', { fastVisit: true, viewportHeight: 900 });
  exp.apply({ type: 'sceneReady' });
  for (let i = 0; i < 600 && exp.snapshot().phase === 'loading'; i += 1) exp.step(16.7);
  exp.apply({ type: 'holdStart' });
  for (let i = 0; i < 200 && exp.snapshot().phase !== 'running'; i += 1) exp.step(16.7);
  return exp;
}

describe('Experience scroll', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
  });
  afterEach(() => vi.useRealTimers());

  it('reports a velocity while scrolling and zero once still', () => {
    const exp = runningExperience();
    expect(exp.snapshot().scrollVelocity).toBeCloseTo(0, 1);
    for (let i = 0; i < 10; i += 1) {
      exp.apply({ type: 'scrollBy', delta: 8 });
      exp.step(16.7);
    }
    expect(exp.snapshot().scrollVelocity).toBeGreaterThan(1);
    for (let i = 0; i < 400; i += 1) exp.step(16.7);
    expect(exp.snapshot().scrollVelocity).toBeCloseTo(0, 1);
  });

  it('ignores scroll input while a stage hold is pressed', () => {
    const exp = runningExperience();
    for (let i = 0; i < 400; i += 1) {
      exp.apply({ type: 'scrollBy', delta: 24 });
      exp.step(16.7);
    }
    expect(exp.snapshot().gate).not.toBeNull();
    exp.apply({ type: 'holdStart' });
    exp.step(16.7);
    const before = exp.snapshot().totalProgress;
    for (let i = 0; i < 30; i += 1) {
      exp.apply({ type: 'scrollBy', delta: -24 });
      exp.step(16.7);
    }
    expect(exp.snapshot().totalProgress).toBeCloseTo(before, 3);
  });
});
