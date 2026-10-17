import { describe, expect, it } from 'vitest';

import {
  PLAYER_BOARD,
  PLAYER_PODIUM,
  playerHeroWorld,
  playerMateWorld,
} from '../../../../src/engine/world/sets/player/player-layout';

describe('player layout', () => {
  it('moves the hero from off-stage to the podium', () => {
    const start = playerHeroWorld(0);
    const end = playerHeroWorld(1);
    expect(start.x).toBeLessThan(end.x);
    expect(end.x).toBeCloseTo(PLAYER_PODIUM.x, 5);
    expect(end.z).toBeCloseTo(PLAYER_PODIUM.z, 5);
  });
  it('trails mates to the left of the hero', () => {
    const hero = playerHeroWorld(0.7);
    const m0 = playerMateWorld(0, 0.7, 1.3);
    const m1 = playerMateWorld(1, 0.7, 1.6);
    expect(m0.x).toBeLessThan(hero.x);
    expect(m1.x).toBeLessThan(m0.x);
    expect(PLAYER_BOARD.x).toBeGreaterThan(PLAYER_PODIUM.x);
  });
});