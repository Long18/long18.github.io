import { describe, expect, it } from 'vitest';

import { CROWD } from '../../../src/engine/stages/press-start/press-start-crowd';
import { pressStartStage } from '../../../src/engine/stages/press-start/press-start-stage';
import { playerStage } from '../../../src/engine/stages/player/player-stage';
import { PRESS_PEDESTAL } from '../../../src/engine/world/sets/press-start/press-start-layout';
import { playerHandProgress } from '../../../src/engine/world/sets/player/player-layout';

describe('press-start cast', () => {
  it('casts the trio and the crowd with world positions, red pointing', () => {
    const poses = pressStartStage.cast!(0, {}, 1.5);
    expect(poses).toHaveLength(CROWD.length + 3);
    expect(poses.every((p) => p.world)).toBe(true);
    expect(poses.find((p) => p.id === 'trio-red')?.action).toBe('point');
    expect(poses.filter((p) => p.action === 'talk').length).toBeGreaterThan(0);
  });
  it('returns the same array every call', () => {
    expect(pressStartStage.cast!(0, {}, 0)).toBe(pressStartStage.cast!(0, {}, 9));
  });
  it('keeps the trio near the pedestal and crowd outside', () => {
    const poses = pressStartStage.cast!(0, {}, 0);
    const trio = poses.filter((p) => p.id.startsWith('trio'));
    const crowd = poses.filter((p) => p.id.startsWith('crowd'));
    for (const p of trio) {
      expect(Math.hypot(p.world!.x, p.world!.z)).toBeLessThan(PRESS_PEDESTAL.radius * 1.5);
    }
    for (const p of crowd) {
      expect(Math.hypot(p.world!.x, p.world!.z)).toBeGreaterThan(PRESS_PEDESTAL.radius * 1.5);
    }
  });
  it('holds red point at time zero', () => {
    const red = pressStartStage.cast!(0, {}, 0).find((p) => p.id === 'trio-red')!;
    expect(red.phase).toBe(1);
    expect(red.turn).toBeGreaterThan(0.3);
  });
});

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
