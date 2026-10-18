import type { ActorPose } from '../../world/actors/actor-types';
import { SHELF, shippedCrowdX, shippedCrowdZ, shippedLeanerX, shippedLeanerZ, shelfBoardX } from '../../world/sets/shipped/shipped-shelf-layout';
import { walkPhase } from '../../world/actors/walk-phase';
import { beatWindow } from '../beat-window';
import { shippedMark } from './shipped-vars';

const COLORS = ['yellow', 'blue', 'red'] as const;
const AFTER = 0.16;
/** Smaller than the default actor so the shelf and its boards stay the focal subject. */
const CREW_SCALE = 0.65;
const frac = (n: number) => n - Math.floor(n);
const pose = (id: string, color: ActorPose['color']): ActorPose => ({
  id,
  color,
  x: 0,
  y: 0,
  scale: CREW_SCALE,
  facing: 1,
  action: 'idle',
  phase: 0,
  opacity: 1,
  world: { x: 0, z: 0 },
});

/** Carriers walk from the side with a card prop, hand off to the 3D shelf, then join the crowd row leaning on hold. */
export function createShippedCast(covers: readonly (string | null)[]): (
  t: number,
  _layout: unknown,
  time: number,
  hold?: number,
) => readonly ActorPose[] {
  const n = covers.length;
  const props = covers.map((ref) => (ref ? ({ kind: 'card', ref } as const) : undefined));
  const carriers = covers.map((_, i) => pose(`carrier-${i}`, COLORS[i % 3]));
  const crowd = COLORS.map((c) => ({ ...pose(`crowd-${c}`, c), crowd: true }));
  const all = [...carriers, ...crowd];
  return (t, _layout, time, hold = 0, speed = 0) => {
    for (let i = 0; i < n; i += 1) {
      const p = carriers[i]!;
      const mark = shippedMark(i, n);
      const goalX = shelfBoardX(i, n);
      const walk = beatWindow(t, mark - 0.2, mark);
      const u = beatWindow(t, mark, mark + Math.min(1 - mark, AFTER));
      const spot = shippedCrowdX(i, n);
      p.prop = undefined;
      p.opacity = t >= mark - 0.2 ? 1 : 0;
      if (u === 0) {
        p.world!.x = SHELF.entryX + (goalX - SHELF.entryX) * walk;
        p.world!.z = SHELF.carryZ;
        p.facing = 1;
        p.action = walk > 0 ? 'carry' : 'idle';
        p.phase = walkPhase(walk + speed * 0.08);
        p.prop = walk > 0 ? props[i] : undefined;
        continue;
      }
      const go = beatWindow(u, 0.5, 0.95);
      p.world!.x = goalX + (spot - goalX) * go;
      p.world!.z = SHELF.carryZ + (shippedCrowdZ(i, n) - SHELF.carryZ) * go;
      p.facing = spot < goalX ? -1 : 1;
      if (u < 0.2) {
        p.action = 'drop';
        p.phase = u / 0.2;
      } else if (u < 0.5) {
        p.action = 'cheer';
        p.phase = frac(time * 1.4 + i * 0.3);
      } else if (go < 1) {
        p.action = 'walk';
        p.phase = walkPhase(Math.abs(p.world!.x - goalX));
      } else {
        p.action = 'idle';
        p.phase = frac(time * 0.5 + i * 0.27);
      }
    }
    for (let i = 0; i < 3; i += 1) {
      const p = crowd[i]!;
      p.world!.x = shippedLeanerX(i, n);
      p.world!.z = shippedLeanerZ(i, n);
      p.facing = i === 2 ? -1 : 1;
      p.action = hold > 0 ? 'lean' : speed > 0.02 ? 'wave' : 'idle';
      p.phase = hold > 0 ? hold : frac(time * 0.5 + i * 0.3 + speed * 1.4);
    }
    return all;
  };
}