import { describe, expect, it } from 'vitest';

import { demoCircleNdc } from '../../../src/engine/stages/press-start/hand-pointer';
import { handVisibleHeight } from '../../../src/engine/stages/press-start/hand-placement';

describe('demoCircleNdc', () => {
  it('starts at the top of the ring and comes back after one sweep', () => {
    expect({ ...demoCircleNdc(0, 1) }).toEqual({ x: 0, y: -0.2 });
    const again = { ...demoCircleNdc(2, 1) };
    expect(again.x).toBeCloseTo(0);
    expect(again.y).toBeCloseTo(-0.2);
  });

  it('turns clockwise: early in the sweep it is right of centre', () => {
    // easeInOutCubic(0.5) = 0.5, so half the period is half a turn: the bottom.
    expect(demoCircleNdc(1, 1).y).toBeCloseTo(0.2);
    expect(demoCircleNdc(0.6, 1).x).toBeGreaterThan(0);
  });

  it('keeps the ring round on a wide screen', () => {
    // The result is a shared object, so read it before the next call.
    expect(demoCircleNdc(1, 2).y).toBeCloseTo(0.2);
    expect(demoCircleNdc(0.7937, 2).x).toBeCloseTo(0.1, 2); // easeInOutCubic(~0.397) ≈ 0.25
  });

  it('caps the ring at 5.5rem on a tall viewport', () => {
    expect(demoCircleNdc(0, 1, 500).y).toBeCloseTo(-0.2);
    expect(demoCircleNdc(0, 1, 1004).y).toBeCloseTo(-(88 / 502));
  });
});

describe('handVisibleHeight', () => {
  it('uses the shorter side so a tall viewport does not blow the hand up', () => {
    const wide = handVisibleHeight(5, 50, 1.6);
    const tall = handVisibleHeight(5, 50, 0.5);
    expect(tall).toBeLessThan(wide);
    expect(tall).toBeCloseTo(wide * 0.5, 5);
  });
});
