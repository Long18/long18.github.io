import type { ActorAction } from '@long18/engine-world/actors/actor-types';

/** Angles in radians about the side axis (+ = forward); `bodyY` in actor heights (0 = standing); `squash` 1 = rest. */
export type JointPose = {
  bodyY: number;
  bodyTilt: number;
  headTilt: number;
  armL: number;
  armR: number;
  legL: number;
  legR: number;
  squash: number;
};

const TAU = Math.PI * 2;
const CYCLIC = new Set<ActorAction>(['idle', 'walk', 'run', 'carry', 'cheer', 'wave', 'talk']);

/** Pure pose for an action at `phase`; writes into `out` when given (no other allocation). Cyclic actions wrap, one-shots clamp to 0..1. */
export function jointPose(
  action: ActorAction,
  phase: number,
  out: JointPose = { bodyY: 0, bodyTilt: 0, headTilt: 0, armL: 0, armR: 0, legL: 0, legR: 0, squash: 1 },
): JointPose {
  const raw = Number.isFinite(phase) ? phase : 0;
  const p = CYCLIC.has(action) ? raw - Math.floor(raw) : Math.min(1, Math.max(0, raw));
  const s = Math.sin(p * TAU);
  const c = Math.cos(p * TAU);
  const bob = Math.abs(s);
  out.bodyY = 0;
  out.bodyTilt = 0;
  out.headTilt = 0;
  out.armL = 0;
  out.armR = 0;
  out.legL = 0;
  out.legR = 0;
  out.squash = 1;
  switch (action) {
    case 'walk':
      out.bodyY = 0.03 * bob;
      out.armL = -0.6 * s;
      out.armR = 0.6 * s;
      out.legL = 0.7 * s;
      out.legR = -0.7 * s;
      break;
    case 'run':
      out.bodyY = 0.08 * bob;
      out.bodyTilt = 0.25;
      out.headTilt = -0.1;
      out.armL = -1.2 * s;
      out.armR = 1.2 * s;
      out.legL = 1.1 * s;
      out.legR = -1.1 * s;
      break;
    case 'carry':
      out.bodyY = 0.03 * bob;
      out.armL = Math.PI;
      out.armR = Math.PI;
      out.legL = 0.7 * s;
      out.legR = -0.7 * s;
      break;
    case 'jump': {
      const lift = Math.sin(p * Math.PI);
      out.bodyY = 0.4 * lift;
      out.armL = 2.4 * lift;
      out.armR = 2.4 * lift;
      out.legL = 0.4 * lift;
      out.legR = -0.2 * lift;
      out.squash = 1 + 0.15 * lift - 0.2 * (1 - lift) ** 3;
      break;
    }
    case 'drop':
      out.armL = Math.PI * (1 - p);
      out.armR = out.armL;
      out.bodyTilt = 0.15 * Math.sin(p * Math.PI);
      break;
    case 'cheer':
      out.bodyY = 0.1 * bob;
      out.armL = 2.8 + 0.3 * c;
      out.armR = 2.8 - 0.3 * c;
      out.headTilt = -0.15;
      out.squash = 1 - 0.04 * s * s;
      break;
    case 'wave':
      out.armR = 2.6 + 0.4 * s;
      out.headTilt = 0.08 * s;
      break;
    case 'talk': {
      // Two nods and an alternating pair of small hand gestures per cycle.
      out.bodyY = 0.012 * bob;
      out.headTilt = 0.12 * Math.sin(p * TAU * 2);
      out.bodyTilt = 0.04 * s;
      out.armR = 0.9 + 0.55 * s;
      out.armL = 0.35 - 0.3 * s;
      break;
    }
    case 'lean':
      out.bodyTilt = 0.35 * p;
      out.headTilt = 0.1 * p;
      out.armR = 0.3 * p;
      break;
    case 'point':
      out.armR = 1.3 * p; // a little below horizontal, so it can aim down at something
      out.headTilt = 0.05 * p;
      break;
    default:
      out.bodyY = 0.01 * s;
      out.armL = 0.04 * s;
      out.armR = -0.04 * s;
      out.headTilt = 0.03 * c;
      out.squash = 1 + 0.015 * s;
  }
  return out;
}
