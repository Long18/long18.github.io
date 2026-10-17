import { describe, expect, it } from 'vitest';

import { createShippedCast } from '../../../src/engine/stages/shipped/shipped-cast';
import { shippedMark } from '../../../src/engine/stages/shipped/shipped-vars';
import { shelfBoardX } from '../../../src/engine/world/sets/shipped/shipped-shelf-layout';
import { createStackCast } from '../../../src/engine/stages/stack/stack-cast';
import { coinWindows } from '../../../src/engine/stages/stack/stack-vars';
import { stackSideX } from '../../../src/engine/world/sets/stack/stack-basin-layout';

const covers = ['/a.png', '/b.png', null];
const coins = ['A', 'B', 'C', 'D'].map((name) => ({ name }));

describe('shipped cast', () => {
  const cast = createShippedCast(covers);
  it('casts one carrier per card plus three crowd, in one stable array', () => {
    const a = cast(0.3, {}, 1, 0);
    expect(a).toHaveLength(covers.length + 3);
    expect(cast(0.9, {}, 2, 0)).toBe(a);
  });
  it('carries the cover toward the shelf mark, then drops it', () => {
    const mark = shippedMark(0, 3);
    const mid = cast(mark - 0.1, {}, 0, 0).find((p) => p.id === 'carrier-0')!;
    expect(mid.action).toBe('carry');
    expect(mid.prop).toEqual({ kind: 'card', ref: '/a.png' });
    expect(mid.world!.x).toBeLessThan(shelfBoardX(0, 3));
    const after = cast(mark + 0.01, {}, 0, 0).find((p) => p.id === 'carrier-0')!;
    expect(after.action).toBe('drop');
    expect(after.prop).toBeUndefined();
  });
  it('carries nothing when the project has no cover', () => {
    const p = cast(shippedMark(2, 3) - 0.1, {}, 0, 0).find((q) => q.id === 'carrier-2')!;
    expect(p.action).toBe('carry');
    expect(p.prop).toBeUndefined();
  });
  it('crowd leans while the hold is held and idles otherwise', () => {
    const crowd = (h: number) => cast(1, {}, 0, h).filter((p) => p.id.startsWith('crowd'));
    expect(crowd(0).every((p) => p.action === 'idle')).toBe(true);
    expect(crowd(0.5).every((p) => p.action === 'lean' && p.phase === 0.5)).toBe(true);
  });
  it('ends with every carrier idle in the crowd', () => {
    const end = cast(1, {}, 0, 0).filter((p) => p.id.startsWith('carrier'));
    expect(end.every((p) => p.action === 'idle' && p.opacity === 1 && !p.prop)).toBe(true);
  });
  it('uses world coordinates for every visible actor', () => {
    for (let k = 0; k <= 40; k += 1) {
      for (const p of cast(k / 40, {}, k, 0).filter((q) => q.opacity > 0)) {
        expect(p.world).toBeDefined();
        expect(Math.abs(p.world!.x)).toBeLessThan(8);
      }
    }
  });
  it('rests 6 carriers plus the crowd at distinct world X', () => {
    const six = createShippedCast(['a', 'b', 'c', 'd', 'e', 'f'].map((x) => `/${x}.png`));
    const xs = six(1, {}, 0, 0).map((p) => p.world!.x).sort((a, b) => a - b);
    expect(xs).toHaveLength(9);
    for (let i = 1; i < xs.length; i += 1) expect(xs[i]! - xs[i - 1]!).toBeGreaterThanOrEqual(0.6);
  });
});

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