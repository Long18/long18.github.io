import { describe, expect, it } from 'vitest';

import type { ActorPose } from '../../../src/engine/world/actors/actor-types';
import { roadPoint, spawnBeside } from '../../../src/engine/world/sets/timeline/timeline-road-curve';
import { explorePinUvFromIndex } from '../../../src/content/explore-map-pin-layout';
import { createExploreCast } from '../../../src/engine/stages/explore/explore-cast';
import { uvToWorld } from '../../../src/engine/world/sets/explore/explore-map-uv';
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
  const cast = createExploreCast();
  it('idles beside the opening pin in world space', () => {
    const seed = uvToWorld(explorePinUvFromIndex(0).u, explorePinUvFromIndex(0).v);
    const a = cast(0.5, {}, 1);
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({
      id: 'guide',
      color: 'red',
      action: 'idle',
      opacity: 1,
      world: { x: seed.x - 2.8, z: seed.z - 2.4 },
    });
    expect(cast(0.9, {}, 2)).toBe(a);
  });
  it('points toward an open pin', async () => {
    const { exploreOpenPinRef } = await import('../../../src/engine/stages/explore/explore-open-pin');
    exploreOpenPinRef.world = { x: 10, z: -4 };
    const right = cast(0.5, {}, 0)[0]!;
    expect(right.action).toBe('point');
    expect(right.facing).toBe(-1);
    exploreOpenPinRef.world = { x: 18, z: 10 };
    expect(cast(0.5, {}, 0)[0]!.facing).toBe(1);
    exploreOpenPinRef.world = null;
  });
});