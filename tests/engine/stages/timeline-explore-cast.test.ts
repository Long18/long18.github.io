import { describe, expect, it } from 'vitest';

import type { ActorPose } from '../../../src/engine/world/actors/actor-types';
import { roadPoint, spawnBeside } from '../../../src/engine/world/sets/timeline/timeline-road-curve';
import { loadSnapshot } from '../../../src/content/snapshot/load-snapshot';
import { createExploreCast } from '../../../src/engine/stages/explore/explore-cast';
import { curveAt } from '../../../src/engine/world/sets/explore/explore-road-curve';
import { exploreTown } from '../../../src/engine/world/sets/explore/explore-town';
import { createTimelineCast } from '../../../src/engine/stages/timeline/timeline-cast';
import { signMark } from '../../../src/engine/stages/timeline/timeline-vars';

const spawns = (a: readonly ActorPose[]) => a.filter((p) => p.id.startsWith('spawn'));

describe('timeline cast', () => {
  const cast = createTimelineCast(4);
  it('casts a runner plus one spawn per sign in one stable array', () => {
    const a = cast(0.3, {}, 1);
    expect(a).toHaveLength(5);
    expect(cast(0.9, {}, 2)).toBe(a);
  });
  it('shows as many spawns as signs passed', () => {
    for (const [t, n] of [[0, 1], [0.1, 1], [0.26, 2], [0.51, 3], [1, 4]] as const) {
      expect(spawns(cast(t, {}, 0)).filter((p) => p.opacity > 0)).toHaveLength(n);
    }
  });
  it('keeps every spawn and the runner on the road curve', () => {
    const a = cast(1, {}, 0);
    for (const p of spawns(a)) {
      const i = Number(p.id.slice(6));
      const mark = signMark(i, 4);
      const side = spawnBeside(mark);
      expect(p.world!.x).toBeCloseTo(side.x, 1);
      expect(p.world!.z).toBeCloseTo(side.z, 1);
    }
    const run = cast(0.5, {}, 0).find((p) => p.id === 'runner')!;
    const mid = roadPoint(0.5);
    expect(run.world!.x).toBeCloseTo(mid.x, 1);
    expect(run.world!.z).toBeCloseTo(mid.z, 1);
    expect(run.action).toBe('run');
    expect(run.facing).toBe(1);
  });
  it('jumps at the mark, waves, then idles; the runner idles at the end', () => {
    const m = signMark(0, 4);
    const at = (t: number) => cast(t, {}, 0).find((p) => p.id === 'spawn-0')!;
    expect(at(m + 0.01).action).toBe('jump');
    expect(at(m + 0.07).action).toBe('wave');
    expect(at(1).action).toBe('idle');
    expect(cast(1, {}, 0).find((p) => p.id === 'runner')!.action).toBe('idle');
  });
});

describe('explore cast', () => {
  const town = exploreTown(loadSnapshot('en'));
  const near = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
  it('waits at the harbour, the road start, in world space', async () => {
    const { exploreOpenPinRef } = await import('../../../src/engine/stages/explore/explore-open-pin');
    exploreOpenPinRef.world = null;
    const cast = createExploreCast();
    const a = cast(0.5, {}, 1);
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ id: 'guide', color: 'red', action: 'idle', opacity: 1 });
    expect(near(a[0]!.world!, curveAt(town.curve, 0))).toBeLessThan(1);
    expect(cast(0.9, {}, 2)).toBe(a);
  });
  it('walks the road to the open building without jumping, then points at it', async () => {
    const { exploreOpenPinRef } = await import('../../../src/engine/stages/explore/explore-open-pin');
    const cast = createExploreCast();
    cast(0.5, {}, 0);
    const target = town.spots[20]!;
    exploreOpenPinRef.world = { x: target.x, z: target.z };
    let prev = { ...cast(0.5, {}, 0.016)[0]!.world! };
    let walked = 0;
    let time = 0.016;
    for (; time < 12; time += 1 / 30) {
      const g = cast(0.5, {}, time)[0]!;
      expect(near(g.world!, prev)).toBeLessThan(0.7);
      prev = { ...g.world! };
      if (g.action === 'point') break;
      expect(g.action).toBe('walk');
      walked += 1;
    }
    expect(walked).toBeGreaterThan(10);
    const g = cast(0.5, {}, time)[0]!;
    expect(g.action).toBe('point');
    expect(near(g.world!, target)).toBeLessThan(5);
    expect(g.facing).toBe(target.x < g.world!.x ? -1 : 1);
    exploreOpenPinRef.world = null;
  });
});
