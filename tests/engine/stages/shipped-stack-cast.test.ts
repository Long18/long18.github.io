import { describe, expect, it } from 'vitest';

import type { ActorLayout } from '../../../src/engine/actors/actor-types';
import { createShippedCast } from '../../../src/engine/stages/shipped/shipped-cast';
import { shippedMark } from '../../../src/engine/stages/shipped/shipped-vars';
import { createStackCast } from '../../../src/engine/stages/stack/stack-cast';
import { coinWindows } from '../../../src/engine/stages/stack/stack-vars';

const covers = ['/a.png', '/b.png', null];
const shipped = (w: number, n = 3): ActorLayout => {
  const free = w >= 700 ? Math.max(288, w - 896) : w;
  const out: ActorLayout = { field: { x: 0, y: 0, w, h: 600 }, crowd: { x: (w - free) / 2, y: 400, w: free, h: 100 } };
  for (let i = 0; i < n; i += 1) out[`slot-${i}`] = { x: w / 2 - 280 + i * 100, y: 200, w: 90, h: 70 };
  return out;
};
const stack = (w: number): ActorLayout => {
  const pw = Math.min(480, w * 0.52);
  return { yard: { x: 0, y: 300, w, h: 200 }, pool: { x: (w - pw) / 2, y: 350, w: pw, h: 150 } };
};
const coins = ['A', 'B', 'C', 'D'].map((name) => ({ name }));

describe('shipped cast', () => {
  const cast = createShippedCast(covers);
  it('casts one carrier per card plus three crowd, in one stable array', () => {
    const a = cast(0.3, shipped(1000), 1, 0);
    expect(a).toHaveLength(covers.length + 3);
    expect(cast(0.9, shipped(1000), 2, 0)).toBe(a);
  });
  it('carries the cover to the slot anchor by the mark, then drops it', () => {
    const mark = shippedMark(0, 3);
    const mid = cast(mark - 0.1, shipped(1000), 0, 0).find((p) => p.id === 'carrier-0')!;
    expect(mid.action).toBe('carry');
    expect(mid.prop).toEqual({ kind: 'card', ref: '/a.png' });
    const at = cast(mark, shipped(1000), 0, 0).find((p) => p.id === 'carrier-0')!;
    expect(at.x).toBeCloseTo(265);
    const after = cast(mark + 0.01, shipped(1000), 0, 0).find((p) => p.id === 'carrier-0')!;
    expect(after.action).toBe('drop');
    expect(after.prop).toBeUndefined();
  });
  it('carries nothing when the project has no cover', () => {
    const p = cast(shippedMark(2, 3) - 0.1, shipped(1000), 0, 0).find((q) => q.id === 'carrier-2')!;
    expect(p.action).toBe('carry');
    expect(p.prop).toBeUndefined();
  });
  it('crowd leans while the hold is held and idles otherwise', () => {
    const crowd = (h: number) => cast(1, shipped(1000), 0, h).filter((p) => p.id.startsWith('crowd'));
    expect(crowd(0).every((p) => p.action === 'idle')).toBe(true);
    expect(crowd(0.5).every((p) => p.action === 'lean' && p.phase === 0.5)).toBe(true);
  });
  it('ends with every carrier idle in the crowd', () => {
    const end = cast(1, shipped(1000), 0, 0).filter((p) => p.id.startsWith('carrier'));
    expect(end.every((p) => p.action === 'idle' && p.opacity === 1 && !p.prop)).toBe(true);
  });
  it('keeps visible actors inside [24, w-24] and casts nothing without anchors', () => {
    for (const w of [500, 1440]) {
      for (let k = 0; k <= 40; k += 1) {
        for (const p of cast(k / 40, shipped(w), k, 0).filter((q) => q.opacity > 0)) {
          expect(p.x).toBeGreaterThanOrEqual(24);
          expect(p.x).toBeLessThanOrEqual(w - 24);
        }
      }
    }
    expect(cast(0.5, {}, 0, 0)).toHaveLength(0);
  });
  it('rests 6 cards plus the crowd at distinct spots 40 px apart inside the free area', () => {
    const six = createShippedCast(['a', 'b', 'c', 'd', 'e', 'f'].map((x) => `/${x}.png`));
    for (const w of [500, 1440]) {
      const xs = six(1, shipped(w, 6), 0, 0).map((p) => p.x).sort((a, b) => a - b);
      expect(xs).toHaveLength(9);
      for (let i = 1; i < xs.length; i += 1) expect(xs[i]! - xs[i - 1]!).toBeGreaterThanOrEqual(40);
      expect(xs[0]).toBeGreaterThanOrEqual(24);
      expect(xs[8]).toBeLessThanOrEqual(w - 24);
      if (w > 700) expect(xs[8]).toBeLessThanOrEqual(1016 - 30);
    }
  });
});

describe('stack cast', () => {
  const cast = createStackCast(coins);
  it('casts one carrier per coin in a stable array', () => {
    const a = cast(0.3, stack(1000), 0, 0);
    expect(a).toHaveLength(coins.length);
    expect(cast(0.6, stack(1000), 0, 0)).toBe(a);
  });
  it('carries the coin by name and hides the moment its drop starts', () => {
    const mid = cast(0.15, stack(1000), 0, 0)[0]!;
    expect(coinWindows(0.15, 0, 4).carry).toBeGreaterThan(0);
    expect(mid.action).toBe('carry');
    expect(mid.prop).toEqual({ kind: 'coin', ref: 'A' });
    expect(coinWindows(0.3, 0, 4).drop).toBeGreaterThan(0);
    expect(cast(0.3, stack(1000), 0, 0)[0]!.opacity).toBe(0);
    expect(cast(1, stack(1000), 0, 0).every((p) => p.opacity === 0)).toBe(true);
  });
  it('comes from the right at 1000 px and alternates sides at 500 px', () => {
    const wide = cast(0.01, stack(1000), 0, 0);
    expect(wide[0]!.x).toBeGreaterThan(500);
    expect(wide[1]!.x).toBeGreaterThan(500);
    const nar = cast(0.2, stack(500), 0, 0).map((p) => p.facing);
    expect(nar[0]).not.toBe(nar[1]);
  });
  it('keeps visible actors inside [24, w-24] and 40 px apart at 500 and 1440 px', () => {
    const twelve = createStackCast(Array.from({ length: 12 }, (_, i) => ({ name: `S${i}` })));
    for (const w of [500, 1440]) {
      for (let k = 0; k <= 400; k += 1) {
        const vis = twelve(k / 400, stack(w), 0, 0).filter((q) => q.opacity > 0).map((q) => q.x).sort((a, b) => a - b);
        for (const x of vis) {
          expect(x).toBeGreaterThanOrEqual(24);
          expect(x).toBeLessThanOrEqual(w - 24);
        }
        for (let i = 1; i < vis.length; i += 1) expect(vis[i]! - vis[i - 1]!).toBeGreaterThanOrEqual(40);
      }
    }
  });
});
