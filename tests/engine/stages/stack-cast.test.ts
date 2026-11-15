import { describe, expect, it } from 'vitest';

import { createStackCast } from '../../../src/engine/stages/stack/stack-cast';
import { coinWindows } from '../../../src/engine/stages/stack/stack-vars';
import { stackSideX } from '../../../src/engine/world/sets/stack/stack-basin-layout';

const coins = ['A', 'B', 'C', 'D'].map((name) => ({ name }));

describe('stack cast', () => {
  const cast = createStackCast(coins);
  it('casts one carrier per coin in a stable array', () => {
    const a = cast(0.3, {}, 0, 0);
    expect(a).toHaveLength(coins.length);
    expect(cast(0.6, {}, 0, 0)).toBe(a);
  });
  it('carries the coin by name and hides the moment its drop starts', () => {
    const mid = cast(0.15, {}, 0, 0)[0]!;
    expect(coinWindows(0.15, 0, 4).carry).toBeGreaterThan(0);
    expect(mid.action).toBe('carry');
    expect(mid.prop).toEqual({ kind: 'coin', ref: 'A' });
    expect(coinWindows(0.3, 0, 4).drop).toBeGreaterThan(0);
    expect(cast(0.3, {}, 0, 0)[0]!.opacity).toBe(0);
    expect(cast(1, {}, 0, 0).every((p) => p.opacity === 0)).toBe(true);
  });
  it('starts from alternating basin sides', () => {
    const early = cast(0.05, {}, 0, 0);
    expect(early[0]!.world!.x).toBeCloseTo(stackSideX(-1));
    expect(early[1]!.world!.x).toBeCloseTo(stackSideX(1));
    expect(early[0]!.facing).not.toBe(early[1]!.facing);
  });
  it('keeps carriers in world space within the yard', () => {
    const twelve = createStackCast(Array.from({ length: 12 }, (_, i) => ({ name: `S${i}` })));
    for (let k = 0; k <= 40; k += 1) {
      const vis = twelve(k / 40, {}, 0, 0).filter((q) => q.opacity > 0).map((q) => q.world!.x).sort((a, b) => a - b);
      for (let i = 1; i < vis.length; i += 1) expect(vis[i]! - vis[i - 1]!).toBeGreaterThanOrEqual(0.5);
    }
  });
});