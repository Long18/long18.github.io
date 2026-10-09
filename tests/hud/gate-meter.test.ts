import { describe, expect, it } from 'vitest';

import { coinsShown, gateFill } from '../../src/hud/gate-meter';

describe('gate meter', () => {
  it('shows one coin per 20 percent, at most five', () => {
    expect([0, 19, 20, 100].map(coinsShown)).toEqual([0, 0, 1, 5]);
  });
  it('clamps the hold fill to 0..1', () => {
    expect(gateFill(0.5, true)).toBe(0.5);
    expect(gateFill(1.2, true)).toBe(1);
    expect(gateFill(-0.1, false)).toBe(0);
  });
});
