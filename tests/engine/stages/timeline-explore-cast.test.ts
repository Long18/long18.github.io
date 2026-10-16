import { describe, expect, it } from 'vitest';

import type { ActorLayout, ActorPose } from '../../../src/engine/actors/actor-types';
import { createExploreCast } from '../../../src/engine/stages/explore/explore-cast';
import { createTimelineCast } from '../../../src/engine/stages/timeline/timeline-cast';
import { roadY } from '../../../src/engine/stages/timeline/timeline-road';
import { signMark } from '../../../src/engine/stages/timeline/timeline-vars';

const track = (w: number): ActorLayout => {
  const tw = w < 900 ? w * 0.92 - 72 : Math.min(w * 0.52, 960) - 72;
  return { track: { x: w < 900 ? w * 0.04 + 36 : w - w * 0.04 - (tw + 72) + 36, y: 120, w: tw, h: 208 } };
};
const spawns = (a: readonly ActorPose[]) => a.filter((p) => p.id.startsWith('spawn'));

describe('timeline cast', () => {
  const cast = createTimelineCast(4);
  it('casts a runner plus one spawn per sign in one stable array', () => {
    const a = cast(0.3, track(1440), 1);
    expect(a).toHaveLength(5);
    expect(cast(0.9, track(1440), 2)).toBe(a);
    expect(cast(0.5, {}, 0)).toHaveLength(0);
  });
  it('shows as many spawns as signs passed', () => {
    for (const [t, n] of [[0.1, 0], [0.125, 1], [0.4, 2], [0.7, 3], [1, 4]] as const) {
      expect(spawns(cast(t, track(1440), 0)).filter((p) => p.opacity > 0)).toHaveLength(n);
    }
  });
  it('keeps every spawn on the road and the runner on its sign mapping', () => {
    const l = track(1440).track!;
    const a = cast(1, track(1440), 0);
    for (const p of spawns(a)) {
      const i = Number(p.id.slice(6));
      expect(p.y).toBeCloseTo(l.y + roadY(signMark(i, 4)) * l.h);
    }
    const run = cast(0.5, track(1440), 0).find((p) => p.id === 'runner')!;
    expect(run.x).toBeCloseTo(l.x + 0.5 * l.w);
    expect(run.y).toBeCloseTo(l.y + roadY(0.5) * l.h);
    expect(run.action).toBe('run');
    expect(run.facing).toBe(1);
  });
  it('jumps at the mark, waves, then idles; the runner idles at the end', () => {
    const m = signMark(0, 4);
    const at = (t: number) => cast(t, track(1440), 0).find((p) => p.id === 'spawn-0')!;
    expect(at(m + 0.01).action).toBe('jump');
    expect(at(m + 0.07).action).toBe('wave');
    expect(at(1).action).toBe('idle');
    expect(cast(1, track(1440), 0).find((p) => p.id === 'runner')!.action).toBe('idle');
  });
  it('stays in [24, w-24] and 40 px clear of other visible actors at 500 and 1440', () => {
    for (const n of [3, 7]) {
      const c = createTimelineCast(n);
      for (const w of [500, 1440]) {
        for (let k = 0; k <= 400; k += 1) {
          const vis = c(k / 400, track(w), 0).filter((q) => q.opacity > 0).map((q) => q.x).sort((a, b) => a - b);
          for (const x of vis) {
            expect(x).toBeGreaterThanOrEqual(24);
            expect(x).toBeLessThanOrEqual(w - 24);
          }
          for (let i = 1; i < vis.length; i += 1) expect(vis[i]! - vis[i - 1]!).toBeGreaterThanOrEqual(40);
        }
      }
    }
  });
});

describe('explore cast', () => {
  const cast = createExploreCast();
  const frame = { x: 100, y: 100, w: 400, h: 400 };
  it('idles bottom-left of the frame without a card, in a stable array', () => {
    const a = cast(0.5, { frame }, 1);
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ id: 'guide', color: 'red', action: 'idle', opacity: 1 });
    expect(a[0]!.x).toBeGreaterThanOrEqual(frame.x + 24);
    expect(a[0]!.y).toBeLessThanOrEqual(frame.y + frame.h);
    expect(cast(0.9, { frame }, 2)).toBe(a);
  });
  it('turns toward an open card and points', () => {
    const right = cast(0.5, { frame, card: { x: 300, y: 150, w: 150, h: 100 } }, 0)[0]!;
    expect(right.action).toBe('point');
    expect(right.facing).toBe(1);
    expect(right.turn).toBeGreaterThan(0.6);
    expect(cast(0.5, { frame, card: { x: 100, y: 150, w: 10, h: 100 } }, 0)[0]!.facing).toBe(-1);
  });
  it('stays inside [24, w-24] at 500 and casts nothing without the frame', () => {
    const p = cast(1, { frame: { x: 0, y: 0, w: 500, h: 400 } }, 0)[0]!;
    expect(p.x).toBeGreaterThanOrEqual(24);
    expect(p.x).toBeLessThanOrEqual(476);
    expect(cast(1, {}, 0)).toHaveLength(0);
  });
});
