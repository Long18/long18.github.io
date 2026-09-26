import { describe, expect, it } from 'vitest';

import { normalizeGateSample } from '../../../src/hud/gate/draw-normalize';

describe('normalizeGateSample', () => {
  it('maps the centre to the origin', () => {
    const rect = { left: 100, top: 200, width: 88, height: 88 };
    const { x, y } = normalizeGateSample(144, 244, rect);
    expect(x).toBeCloseTo(0, 5);
    expect(y).toBeCloseTo(0, 5);
  });

  it('maps the right edge to x ≈ 1', () => {
    const rect = { left: 0, top: 0, width: 100, height: 100 };
    const { x, y } = normalizeGateSample(100, 50, rect);
    expect(x).toBeCloseTo(1, 5);
    expect(y).toBeCloseTo(0, 5);
  });
});