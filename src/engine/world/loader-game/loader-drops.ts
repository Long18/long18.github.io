import type { ActorPose } from '../actors/actor-types';
import { ACTOR_RADIUS, PRESS_ACTORS, PRESS_PEDESTAL } from '../sets/press-start/press-start-layout';
import { createDropBodies, dropsAsleep, stepDrops, type KeepOut } from './loader-physics';
import { pickSphere } from './loader-pick';

export const DROP_CAP = 12;
export const DROP_SCALE = 0.58;
export const DROP_COLORS = ['yellow', 'blue', 'red'] as const;
const FIXED_DT = 1 / 60;
const BODY_R = ACTOR_RADIUS * DROP_SCALE;
const SPAWN_Y = 7;
/** Rows the pile grows in, front to back, so successive drops do not share a spot. */
const ROWS = [1.2, 2.6, 0.2, 3.6, 1.9];

/** The pedestal with its trio, plus the four crowd members beside it. */
const SOLIDS: readonly KeepOut[] = [
  { x: 0, z: 0, r: PRESS_PEDESTAL.radius + 0.35 },
  ...PRESS_ACTORS.slice(0, 4).map((a) => ({ x: a.x, z: a.z, r: ACTOR_RADIUS * a.scale })),
];

/** One pose per pool slot, written in place every frame by the press-start cast. */
export const createDropPoses = (): ActorPose[] =>
  Array.from({ length: DROP_CAP }, (_, i) => ({
    id: `drop-${i}`,
    color: 'yellow',
    x: 0,
    y: 0,
    scale: DROP_SCALE,
    facing: 1,
    action: 'idle',
    phase: 0,
    opacity: 1,
    world: { x: 0, z: 0, y: 0 },
  }));

export type PickRay = { ox: number; oy: number; oz: number; dx: number; dy: number; dz: number };

/** Dropped jelly people: a ring of `DROP_CAP` pooled bodies stepped on a fixed clock. Nothing is allocated after creation. */
export function createLoaderDrops() {
  const bodies = createDropBodies(DROP_CAP);
  let count = 0;
  let total = 0;
  let acc = 0;
  let awake = false;
  const colors: (typeof DROP_COLORS)[number][] = Array.from({ length: DROP_CAP }, () => DROP_COLORS[0]);
  return {
    bodies,
    get count() {
      return count;
    },
    /** Colour of slot `i`: the colour is fixed by drop order, yellow, blue, red, then again. */
    colorOf: (i: number) => colors[i]!,
    /** Drops one person above ground x `x`; returns its slot. The 13th replaces the oldest. */
    drop(x: number): number {
      const slot = total % DROP_CAP;
      const z = ROWS[total % ROWS.length]!;
      let px = Math.max(-6, Math.min(6, x));
      for (const s of SOLIDS) {
        const d = Math.hypot(px - s.x, z - s.z);
        if (d < s.r + BODY_R) px = s.x + Math.sign(px - s.x || 1) * Math.sqrt((s.r + BODY_R) ** 2 - (z - s.z) ** 2);
      }
      bodies.x[slot] = px;
      bodies.y[slot] = SPAWN_Y;
      bodies.z[slot] = z;
      bodies.vx[slot] = 0;
      bodies.vy[slot] = 0;
      bodies.vz[slot] = 0;
      colors[slot] = DROP_COLORS[total % DROP_COLORS.length]!;
      total += 1;
      count = Math.min(total, DROP_CAP);
      awake = true;
      return slot;
    },
    /** Nearest dropped person under the ray, or -1. */
    pick: (ray: PickRay) => pickSphere(ray, bodies.x, bodies.y, bodies.z, count, DROP_SCALE * 0.95, DROP_SCALE * 1.05),
    /** A hop in place with a small sideways nudge. */
    bounce(i: number) {
      awake = true;
      bodies.vy[i] = 8;
      bodies.vx[i] = bodies.vx[i]! + (i % 2 === 0 ? 0.6 : -0.6);
    },
    /** Advance by real seconds in fixed steps; sleeps once everything rests. */
    step(dt: number) {
      if (!awake) return;
      acc += Math.min(dt, 0.1);
      while (acc >= FIXED_DT) {
        stepDrops(bodies, count, FIXED_DT, BODY_R, SOLIDS);
        acc -= FIXED_DT;
      }
      if (dropsAsleep(bodies, count)) {
        awake = false;
        acc = 0;
      }
    },
    clear() {
      count = 0;
      total = 0;
      acc = 0;
      awake = false;
    },
  };
}

export type LoaderDrops = ReturnType<typeof createLoaderDrops>;

/** The one game the loader plays and the press-start cast reads. */
export const loaderDrops: LoaderDrops = createLoaderDrops();
