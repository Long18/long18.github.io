import { describe, expect, it } from 'vitest';

import { handoverShot } from '../../../src/app/handover-shot';
import {
  createMotion,
  MOTION_REST,
  motionVars,
  NEAR_END,
  RECUL_MIN,
  recedeAmount,
  RISE_S,
  stepMotion,
} from '../../../src/engine/stages/covers/handover-motion';
import { depthOffset } from '../../../src/panels/depth-offset';

const run = (index: number, local: number, hold = 0) => ({ running: true, index, local, hold });

describe('recedeAmount', () => {
  it('a run stage recedes over the last NEAR_END of its scroll', () => {
    expect(recedeAmount(1, 0.5, 0)).toBe(0);
    expect(recedeAmount(1, 1 - NEAR_END, 0)).toBe(0);
    expect(recedeAmount(1, 1 - NEAR_END / 2, 0)).toBeCloseTo(0.5);
    expect(recedeAmount(1, 1, 0)).toBeCloseTo(1);
  });
  it('a hold stage follows its hold, whatever the scroll', () => {
    expect(recedeAmount(0, 1, 0)).toBe(0);
    expect(recedeAmount(0, 0.5, 0.4)).toBe(0.4);
    expect(recedeAmount(0, 1, 1)).toBe(1);
  });
  it('cut and explore stages never recede', () => {
    expect(recedeAmount(3, 1, 1)).toBe(0);
    expect(recedeAmount(4, 1, 1)).toBe(0);
  });
});

describe('stepMotion', () => {
  it('holds the end state: hold complete means a full veil, then the next stage rises from it and settles', () => {
    const m = createMotion();
    stepMotion(m, run(0, 1, 1), 0.016);
    expect(motionVars(m)['--cover-veil']).toBe(1);
    expect(motionVars(m)['--recul']).toBeCloseTo(RECUL_MIN);
    stepMotion(m, run(1, 0, 0), 0.016);
    expect(m.rise).toBeGreaterThan(0.98);
    expect(motionVars(m)['--cover-veil']).toBe(1);
    expect(motionVars(m)['--drift']).toBeLessThan(0);
    for (let t = 0; t < RISE_S + 0.1; t += 0.016) stepMotion(m, run(1, 0, 0), 0.016);
    expect(motionVars(m)).toEqual(MOTION_REST);
  });
  it('never stalls: the rise ends on the clock even when the scroll stands still', () => {
    const m = createMotion();
    stepMotion(m, run(0, 0.5), 0.016);
    stepMotion(m, run(1, 0, 0), 0.016);
    stepMotion(m, run(1, 0, 0), RISE_S);
    expect(m.rise).toBe(0);
  });
  it('leaving a cut stage shows no rise, and a gate or loading phase resets', () => {
    const m = createMotion();
    stepMotion(m, run(3, 0.5), 0.016);
    stepMotion(m, run(4, 0, 0), 0.016);
    expect(m.rise).toBe(0);
    m.rise = 1;
    stepMotion(m, { ...run(1, 0), running: false }, 0.016);
    expect(m.rise).toBe(0);
  });
  it('the first stage on entry has no rise', () => {
    const m = createMotion();
    stepMotion(m, run(0, 0), 0.016);
    expect(m.rise).toBe(0);
  });
});

describe('handoverShot', () => {
  const base = () => ({ position: [0, 10, 20] as [number, number, number], target: [0, 0, 0] as [number, number, number], fov: 35 });
  it('leaves the shot alone at rest', () => {
    const shot = base();
    handoverShot(shot, createMotion());
    expect(shot.position).toEqual([0, 10, 20]);
  });
  it('pulls back while receding, and starts higher while rising', () => {
    const back = base();
    handoverShot(back, { index: 1, rise: 0, recede: 1 });
    expect(back.position[2]).toBeGreaterThan(20);
    expect(back.position[1]).toBeCloseTo(10 + 10 * 0.3);
    const up = base();
    handoverShot(up, { index: 2, rise: 1, recede: 0 });
    expect(up.position[1]).toBeGreaterThan(back.position[1]);
  });
});

describe('depthOffset', () => {
  it('is -(centre - viewport centre) * k times the gain, zero at the centre', () => {
    expect(depthOffset(450, 900, 0.2)).toBeCloseTo(0);
    expect(depthOffset(100, 900, 0.1)).toBeGreaterThan(0);
    expect(depthOffset(800, 900, 0.1)).toBeLessThan(0);
    expect(depthOffset(100, 900, 0.2)).toBeCloseTo(2 * depthOffset(100, 900, 0.1));
  });
});

describe('titleOpacity', () => {
  it('stays at 1 during early recede, then fades after 0.5', () => {
    expect(motionVars({ index: 1, rise: 0, recede: 0 })['--title-opacity']).toBe(1);
    expect(motionVars({ index: 1, rise: 0, recede: 0.25 })['--title-opacity']).toBe(1);
    expect(motionVars({ index: 1, rise: 0, recede: 0.5 })['--title-opacity']).toBe(1);
    expect(motionVars({ index: 1, rise: 0, recede: 0.75 })['--title-opacity']).toBeCloseTo(0.5);
    expect(motionVars({ index: 1, rise: 0, recede: 1 })['--title-opacity']).toBe(0);
  });
  it('follows cover veil during rise', () => {
    // At rise=1, cover-veil=1 (clamped), title-opacity=0
    expect(motionVars({ index: 1, rise: 1, recede: 0 })['--title-opacity']).toBe(0);
    // At rise=0.5, cover-veil=0.8, title-opacity=0.2
    expect(motionVars({ index: 1, rise: 0.5, recede: 0 })['--title-opacity']).toBeCloseTo(0.2);
    // At rise=0, cover-veil=0, title-opacity=1
    expect(motionVars({ index: 1, rise: 0, recede: 0 })['--title-opacity']).toBe(1);
  });
  it('is 1 at rest', () => {
    expect(motionVars(createMotion())['--title-opacity']).toBe(1);
  });
});
