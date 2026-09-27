import { describe, expect, it } from 'vitest';

import {
  applyGlideInertia,
  clampHalfHeight,
  entryFramingT,
  fitMapCardPosition,
  headlineShouldFade,
  stickDelta,
  wheelAllowed,
  wheelZoomFactor,
} from '../../../../src/engine/stages/explore/explore-map-motion';

describe('explore map motion', () => {
  it('decays pan inertia with exp(-5·dt)', () => {
    const velocity = { x: 1, y: 0 };
    applyGlideInertia(velocity, 1, false, false);
    expect(velocity.x).toBeCloseTo(Math.exp(-5), 4);
  });

  it('clamps zoom half-height', () => {
    expect(clampHalfHeight(10, 16 / 9, 16 / 9)).toBe(5);
    expect(clampHalfHeight(1, 16 / 9, 16 / 9)).toBe(2.5);
  });

  it('moves at six units per second at full stick', () => {
    const d = stickDelta(1, 0, 0.5);
    expect(d.x).toBe(3);
    expect(d.y).toBe(0);
  });

  it('fits the card beside the marker near each edge', () => {
    const w = 404;
    const h = 320;
    const left = fitMapCardPosition({ markerScreenX: 100, markerScreenY: 400, viewportWidth: 1280, viewportHeight: 800, cardWidth: w, cardHeight: h });
    expect(left.left).toBeGreaterThan(100);
    const right = fitMapCardPosition({ markerScreenX: 1200, markerScreenY: 400, viewportWidth: 1280, viewportHeight: 800, cardWidth: w, cardHeight: h });
    expect(right.left).toBeLessThan(1200);
  });

  it('eases entry framing over 2.4 s', () => {
    expect(entryFramingT(1.2, false)).toBeCloseTo(0.5, 1);
    expect(entryFramingT(2.4, false)).toBe(1);
  });

  it('ignores the wheel for the first second', () => {
    expect(wheelAllowed(0)).toBe(false);
    expect(wheelAllowed(1)).toBe(true);
  });

  it('applies 6.7% zoom per 100 wheel delta units', () => {
    expect(wheelZoomFactor(100)).toBeCloseTo(1 + 100 * 0.000667, 5);
  });

  it('fades headline after 2.5 s or movement', () => {
    expect(headlineShouldFade(2.5, false, false)).toBe(true);
    expect(headlineShouldFade(0, true, false)).toBe(true);
  });
});