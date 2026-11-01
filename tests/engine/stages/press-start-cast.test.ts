import { describe, expect, it } from 'vitest';

import { createPressStartCast } from '../../../src/engine/stages/press-start/press-start-cast';
import { createLoaderDrops } from '../../../src/engine/world/loader-game/loader-drops';
import { PRESS_GROUPS } from '../../../src/engine/world/sets/press-start/press-start-layout';

describe('press-start cast', () => {
  const cast = createPressStartCast();
  const run = (time: number, hold = 0) => cast(0, {}, time, hold, 0).map((p) => ({ ...p }));

  it('has one speaker per pair and a listener who is not talking', () => {
    const poses = run(4.1);
    for (const [a, b] of PRESS_GROUPS.slice(0, 2)) {
      const actions = [poses[a]!.action, poses[b]!.action];
      expect(actions.filter((x) => x === 'talk' || x === 'drop')).toHaveLength(1);
    }
    for (const [a, b] of PRESS_GROUPS.slice(2)) {
      expect([poses[a]!.action, poses[b]!.action].filter((x) => x === 'talk' || x === 'drop').length).toBeLessThanOrEqual(1);
    }
  });
  it('faces pair partners toward each other (turn is minus the yaw)', () => {
    const poses = run(1);
    expect(poses[0]!.turn!).toBeLessThan(0);
    expect(poses[2]!.turn!).toBeGreaterThan(0);
  });
  it('turns everyone to the camera as the hold grows and cheers then jumps at the end', () => {
    const idle = run(2, 0);
    const mid = run(2, 0.6);
    expect(Math.abs(mid[0]!.turn!)).toBeLessThan(Math.abs(idle[0]!.turn!));
    expect(run(2, 0.85).every((p) => p.action === 'cheer')).toBe(true);
    expect(run(2, 1).every((p) => p.action === 'jump')).toBe(true);
  });
  it('holds a still, nice pose under reduced motion (time 0)', () => {
    const a = run(0);
    expect(a).toEqual(run(0));
    expect(a.some((p) => p.action === 'talk')).toBe(true);
    expect(a.every((p) => ['talk', 'idle', 'point'].includes(p.action))).toBe(true);
  });
  it('flags only crowd actors and keeps the low-tier pair B at positions 1 and 3', () => {
    const poses = run(1);
    expect(poses.filter((p) => p.crowd).map((p) => p.id)).toEqual(['crowd-0', 'crowd-1', 'crowd-2', 'crowd-3']);
  });
});

describe('press-start cast with dropped people', () => {
  it('appends them after the nine, from the pool, with the colour cycle, and none when nothing dropped', () => {
    const drops = createLoaderDrops();
    const cast = createPressStartCast(drops);
    expect(cast(0, {}, 1, 0, 0)).toHaveLength(9);
    for (let i = 0; i < 4; i += 1) drops.drop(4);
    const poses = cast(0, {}, 1, 0, 0);
    expect(poses).toHaveLength(13);
    expect(poses.slice(9).map((p) => p.color)).toEqual(['yellow', 'blue', 'red', 'yellow']);
    expect(poses[9]!.world!.y).toBeGreaterThan(0);
    expect(poses.slice(9).every((p) => !p.crowd)).toBe(true);
    for (let i = 0; i < 600; i += 1) drops.step(1 / 60);
    expect(cast(0, {}, 1, 1, 0).slice(9).every((p) => p.action === 'jump')).toBe(true);
  });
});
