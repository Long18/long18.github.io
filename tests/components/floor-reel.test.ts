import { describe, expect, it } from 'vitest';

import { CELL_H, INTRO_FAR_LIMIT, fallsIn, reelEase, reelPosition, reelTarget } from '../../src/components/cards/floor-math';

describe('explorer reel: where the floor stops', () => {
  it('lands square on a card, the given number of cells further on', () => {
    expect(reelTarget(0, 16)).toBe(16 * CELL_H);
    expect(reelTarget(3 * CELL_H + 40, 16)).toBe(19 * CELL_H); // rounds to the nearest card before counting on
  });

  it('never stops between two cards, whatever the start', () => {
    for (const y of [-7.3, 0, 12.9, 500.5]) {
      const stop = reelTarget(y, 16) / CELL_H;
      expect(Math.abs(stop - Math.round(stop))).toBeLessThan(1e-9);
    }
  });
});

describe('explorer reel: how it moves', () => {
  it('starts fast and slows to rest: most of the travel is done early', () => {
    expect(reelEase(0)).toBe(0);
    expect(reelEase(1)).toBe(1);
    expect(reelEase(0.25)).toBeGreaterThan(0.55);
    expect(reelEase(0.5)).toBeGreaterThan(reelEase(0.25));
  });

  it('clamps time outside 0..1 and moves from one position to the other', () => {
    expect(reelEase(-1)).toBe(0);
    expect(reelEase(2)).toBe(1);
    expect(reelPosition(100, 900, 0)).toBe(100);
    expect(reelPosition(100, 900, 1)).toBe(900);
  });
});

describe('explorer reel: no card flip on the Explorer', () => {
  const near = INTRO_FAR_LIMIT + 100;
  it('lets a near card stand and fall on a floor that does not reel', () => {
    expect(fallsIn(true, false, false, near)).toBe(true);
  });

  it('never flips a card on a floor that reels, nor under reduced motion, nor far away', () => {
    expect(fallsIn(true, false, true, near)).toBe(false);
    expect(fallsIn(true, true, false, near)).toBe(false);
    expect(fallsIn(true, false, false, INTRO_FAR_LIMIT - 1)).toBe(false);
    expect(fallsIn(false, false, false, near)).toBe(false);
  });
});
