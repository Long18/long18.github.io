import { describe, expect, it } from 'vitest';

import { playerStage } from '../../../src/engine/stages/player/player-stage';
import { playerHandProgress } from '../../../src/engine/world/sets/player/player-layout';

describe('player stage (Zero hand, D41)', () => {
  it('has no jelly cast: the hand and the coins live in the world set', () => {
    expect(playerStage.cast).toBeUndefined();
  });
  it('plays the hand clip over the walk-in window and holds the end pose after it', () => {
    expect(playerHandProgress(0)).toBe(0);
    expect(playerHandProgress(0.3)).toBeGreaterThan(0);
    expect(playerHandProgress(0.3)).toBeLessThan(1);
    expect(playerHandProgress(0.6)).toBe(1);
    expect(playerHandProgress(1)).toBe(1);
    expect(playerHandProgress(0.2)).toBeLessThan(playerHandProgress(0.4)); // scrolling back lowers it again
  });
});
