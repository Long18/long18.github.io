import { describe, expect, it } from 'vitest';

import { CROWD } from '../../../src/engine/stages/press-start/press-start-crowd';
import { pressStartStage } from '../../../src/engine/stages/press-start/press-start-stage';
import { playerStage } from '../../../src/engine/stages/player/player-stage';
import { PRESS_PEDESTAL } from '../../../src/engine/world/sets/press-start/press-start-layout';
import { PLAYER_PODIUM } from '../../../src/engine/world/sets/player/player-layout';

describe('press-start cast', () => {
  it('casts the trio and the crowd with world positions, red pointing', () => {
    const poses = pressStartStage.cast!(0, {}, 1.5);
    expect(poses).toHaveLength(CROWD.length + 3);
    expect(poses.every((p) => p.world)).toBe(true);
    expect(poses.find((p) => p.id === 'trio-red')?.action).toBe('point');
    expect(poses.filter((p) => p.action === 'wave').length).toBeGreaterThan(0);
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
      expect(Math.hypot(p.world!.x, p.world!.z)).toBeGreaterThan(PRESS_PEDESTAL.radius * 1.8);
    }
  });
  it('holds red point at time zero', () => {
    const red = pressStartStage.cast!(0, {}, 0).find((p) => p.id === 'trio-red')!;
    expect(red.phase).toBe(1);
    expect(red.turn).toBeGreaterThan(0.3);
  });
});

describe('player cast', () => {
  const at = (t: number) => playerStage.cast!(t, {}, 2);
  const walker = (t: number) => at(t).find((p) => p.id === 'walker')!;
  it('walks the hero toward the podium, then idles', () => {
    expect(walker(0.3).action).toBe('walk');
    expect(walker(0.3).world!.x).toBeLessThan(walker(0.6).world!.x);
    expect(walker(1).world!.x).toBeCloseTo(PLAYER_PODIUM.x, 5);
    expect(walker(0.8).action).toBe('idle');
  });
  it('has the mates cheer at the end', () => {
    const mates = at(1).filter((p) => p.id !== 'walker');
    expect(mates).toHaveLength(2);
    expect(mates.every((p) => p.action === 'cheer')).toBe(true);
    expect(at(0.5).filter((p) => p.action === 'cheer')).toHaveLength(0);
  });
  it('returns the same array every call', () => {
    expect(at(0.2)).toBe(at(0.9));
  });
});