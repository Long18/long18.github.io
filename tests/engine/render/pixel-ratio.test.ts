import { describe, expect, it } from 'vitest';

import { pixelRatioFor } from '../../../src/engine/render/pixel-ratio';

describe('pixelRatioFor', () => {
  it('caps high tier at 2', () => {
    expect(pixelRatioFor(3, 'high')).toBe(2);
    expect(pixelRatioFor(1.5, 'high')).toBe(1.5);
  });

  it('caps medium tier at 1.75', () => {
    expect(pixelRatioFor(3, 'medium')).toBe(1.75);
    expect(pixelRatioFor(1.25, 'medium')).toBe(1.25);
  });

  it('caps low tier at 1.5', () => {
    expect(pixelRatioFor(3, 'low')).toBe(1.5);
    expect(pixelRatioFor(1, 'low')).toBe(1);
  });

  it('applies render scale', () => {
    expect(pixelRatioFor(2, 'high', 0.8)).toBeCloseTo(1.6);
    expect(pixelRatioFor(3, 'medium', 0.8)).toBeCloseTo(1.4);
    expect(pixelRatioFor(3, 'low', 0.8)).toBeCloseTo(1.2);
  });
});