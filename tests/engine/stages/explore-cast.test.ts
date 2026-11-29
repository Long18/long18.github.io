import { describe, expect, it } from 'vitest';

import { createExploreCast } from '../../../src/engine/stages/explore/explore-cast';
import { curveAt } from '../../../src/engine/world/sets/explore/explore-road-curve';
import { exploreTown } from '../../../src/engine/world/sets/explore/explore-town';
import { exploreTownSnapshot } from '../world/sets/explore-town-snapshot';

describe('explore cast', () => {
  const town = exploreTown(exploreTownSnapshot());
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
