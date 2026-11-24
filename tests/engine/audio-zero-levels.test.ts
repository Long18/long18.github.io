import { describe, expect, it } from 'vitest';

import { dragLevel, holdRate, moneyBurnVolume } from '../../src/engine/audio/zero-sound-levels';

describe('Zero sound levels', () => {
  it('stretches the hold sound to the hold', () => {
    expect(holdRate(4, 3)).toBeCloseTo(1);
    expect(holdRate(4, 1.5)).toBeCloseTo(2);
    expect(holdRate(0, 3)).toBe(1);
  });
  it('maps pointer speed to the drawing sound', () => {
    expect(dragLevel(0)).toEqual({ volume: 0, rate: 0.7 });
    expect(dragLevel(1000).volume).toBeCloseTo(0.1275);
    expect(dragLevel(5000)).toEqual({ volume: 0.255, rate: 1.4 });
  });
  it('is silent before the first bill catches and holds once the burn clock stops at t 0.35', () => {
    expect(moneyBurnVolume(0)).toBe(0);
    expect(moneyBurnVolume(0.2)).toBeGreaterThan(0.1);
    expect(moneyBurnVolume(1)).toBeCloseTo(moneyBurnVolume(0.35));
  });
});
