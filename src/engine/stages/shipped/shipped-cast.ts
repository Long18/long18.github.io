import type { ActorLayout, ActorPose } from '../../actors/actor-types';
import { walkPhase } from '../../actors/walk-phase';
import { beatWindow } from '../beat-window';
import { shippedMark } from './shipped-vars';

const COLORS = ['yellow', 'blue', 'red'] as const;
const MARGIN = 24;
const AFTER = 0.16;
const frac = (n: number) => n - Math.floor(n);
const pose = (id: string, color: ActorPose['color']): ActorPose => ({
  id, color, x: 0, y: 0, scale: 1, facing: 1, action: 'idle', phase: 0, opacity: 1,
});

/** One carrier per card (colours cycle) walks the cover from the left edge to its slot over its walk window, drops it at the mark, cheers, then joins an evenly spaced row in the `crowd` area beside three crowd actors that lean with the hold. Builds its pose array once. */
export function createShippedCast(covers: readonly (string | null)[]): (t: number, layout: ActorLayout, time: number, hold?: number) => readonly ActorPose[] {
  const n = covers.length;
  const props = covers.map((ref) => (ref ? ({ kind: 'card', ref } as const) : undefined));
  const keys = covers.map((_, i) => `slot-${i}`);
  const carriers = covers.map((_, i) => pose(`carrier-${i}`, COLORS[i % 3]));
  const crowd = COLORS.map((c) => ({ ...pose(`crowd-${c}`, c), crowd: true }));
  const all = [...carriers, ...crowd];
  const none: readonly ActorPose[] = [];
  const first = Math.floor(n / 2); // the crowd takes the three middle places of the row
  return (t, layout, time, hold = 0) => {
    const field = layout.field;
    const row = layout.crowd;
    if (!field || !row) return none;
    const s = Math.max(0.8, Math.min(1.4, (layout['slot-0']?.w ?? 110) / 110));
    const lo = Math.max(field.x + MARGIN, row.x + 28 * s);
    const hi = Math.min(field.x + field.w - MARGIN, row.x + row.w - 28 * s);
    const step = (hi - lo) / (n + 2);
    const feet = row.y + row.h - 2;
    const startX = field.x + MARGIN;
    for (let i = 0; i < n; i += 1) {
      const p = carriers[i];
      const slot = layout[keys[i]];
      p.scale = s;
      p.prop = undefined;
      if (!slot) { p.opacity = 0; continue; }
      const mark = shippedMark(i, n);
      const walk = beatWindow(t, mark - 0.2, mark);
      const u = beatWindow(t, mark, mark + Math.min(1 - mark, AFTER));
      const goalX = Math.min(field.x + field.w - MARGIN, Math.max(startX, slot.x + slot.w / 2));
      const spot = lo + step * (i < first ? i : i + 3);
      p.opacity = walk > 0 ? 1 : 0;
      if (u === 0) {
        p.x = startX + (goalX - startX) * walk;
        p.y = slot.y + slot.h;
        p.facing = 1;
        p.action = 'carry';
        p.phase = walkPhase((p.x - startX) / s);
        p.prop = props[i];
        continue;
      }
      const go = beatWindow(u, 0.5, 0.95);
      p.x = goalX + (spot - goalX) * go;
      p.y = slot.y + slot.h + (feet - (slot.y + slot.h)) * go;
      p.facing = spot < goalX ? -1 : 1;
      if (u < 0.2) { p.action = 'drop'; p.phase = u / 0.2; }
      else if (u < 0.5) { p.action = 'cheer'; p.phase = frac(time * 1.4 + i * 0.3); }
      else if (go < 1) { p.action = 'walk'; p.phase = walkPhase(Math.abs(p.x - goalX) / s); }
      else { p.action = 'idle'; p.phase = frac(time * 0.5 + i * 0.27); }
    }
    for (let i = 0; i < 3; i += 1) {
      const p = crowd[i];
      p.scale = s * 1.1;
      p.x = lo + step * (first + i);
      p.y = feet;
      p.facing = i === 2 ? -1 : 1;
      p.action = hold > 0 ? 'lean' : 'idle';
      p.phase = hold > 0 ? hold : frac(time * 0.5 + i * 0.3);
    }
    return all;
  };
}
