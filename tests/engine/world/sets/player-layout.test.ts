import { describe, expect, it } from 'vitest';

import { ORBIT, orbitPose } from '../../../../src/engine/world/sets/player/player-orbit-pose';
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
  it('opens the coin ring around the podium and keeps it there', () => {
    expect(orbitPose(0, 5, 0, 0).scale).toBe(0);
    for (let i = 0; i < 5; i += 1) {
      const p = orbitPose(i, 5, 1, 3);
      expect(Math.hypot(p.x - PLAYER_PODIUM.x, p.z - PLAYER_PODIUM.z)).toBeCloseTo(ORBIT.radius, 5);
      expect(p.scale).toBeCloseTo(ORBIT.coin, 5);
    }
    expect(orbitPose(0, 5, 1, 0).x).not.toBeCloseTo(orbitPose(0, 5, 1, 1).x, 3);
  });
});
