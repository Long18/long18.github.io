import { describe, expect, it } from 'vitest';

import type { ActorLayout } from '../../../src/engine/actors/actor-types';
import { CROWD } from '../../../src/engine/stages/press-start/press-start-crowd';
import { pressStartStage } from '../../../src/engine/stages/press-start/press-start-stage';
import { playerStage } from '../../../src/engine/stages/player/player-stage';

const start: ActorLayout = {
  baseline: { x: 0, y: 500, w: 1000, h: 160 },
  pill: { x: 400, y: 760, w: 240, h: 56 },
};
const player: ActorLayout = { card: { x: 420, y: 300, w: 200, h: 140 } };

describe('press-start cast', () => {
  it('casts the trio and the crowd, with red pointing at the pill', () => {
    const poses = pressStartStage.cast!(0, start, 1.5);
    expect(poses).toHaveLength(CROWD.length + 3);
    expect(poses.find((p) => p.id === 'trio-red')?.action).toBe('point');
    expect(poses.filter((p) => p.action === 'wave').length).toBeGreaterThan(0);
  });
  it('returns the same array every call', () => {
    expect(pressStartStage.cast!(0, start, 0)).toBe(pressStartStage.cast!(0, start, 9));
  });
  it('casts nothing without anchors', () => {
    expect(pressStartStage.cast!(0, {}, 0)).toHaveLength(0);
  });
});

describe('press-start cast at 500 px', () => {
  const narrow: ActorLayout = { baseline: { x: 0, y: 500, w: 500, h: 160 }, pill: { x: 130, y: 760, w: 240, h: 56 } };
  it('hides crowd actors that an edge would cut and keeps the array', () => {
    const poses = pressStartStage.cast!(0, narrow, 0);
    expect(poses).toHaveLength(CROWD.length + 3);
    const crowd = poses.filter((p) => p.id.startsWith('crowd'));
    expect(crowd.some((p) => p.opacity === 0)).toBe(true);
    for (const p of poses.filter((q) => q.opacity > 0)) {
      expect(p.x - 30 * p.scale).toBeGreaterThanOrEqual(0);
      expect(p.x + 30 * p.scale).toBeLessThanOrEqual(500);
    }
  });
  it('turns red toward the pill and holds the point at time 0', () => {
    const red = pressStartStage.cast!(0, narrow, 0).find((p) => p.id === 'trio-red')!;
    expect(red.turn).toBeGreaterThan(0.6);
    expect(red.phase).toBe(1);
  });
});

describe('player cast at 500 px', () => {
  it('keeps every actor inside the left margin once arrived', () => {
    const poses = playerStage.cast!(1, { card: { x: 155, y: 300, w: 192, h: 130 } }, 1);
    for (const p of poses) expect(p.x).toBeGreaterThanOrEqual(24);
    expect(Math.max(...poses.map((p) => p.x))).toBeLessThan(155);
  });
});

describe('player cast', () => {
  const at = (t: number) => playerStage.cast!(t, player, 2);
  const walker = (t: number) => at(t).find((p) => p.id === 'walker')!;
  it('walks the walker in from the left to the card, then idles', () => {
    expect(walker(0.3).action).toBe('walk');
    expect(walker(0.3).x).toBeLessThan(walker(0.6).x);
    expect(walker(0.6).x).toBeLessThanOrEqual(player.card.x);
    expect(walker(0.6).x).toBeGreaterThan(player.card.x - 160);
    expect(walker(1).x).toBe(walker(0.6).x);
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
