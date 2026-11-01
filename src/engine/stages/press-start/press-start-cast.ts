import type { ActorLayout, ActorPose } from '../../world/actors/actor-types';
import {
  PRESS_ACTORS,
  PRESS_GROUPS,
  PRESS_YAW,
  pressYawToCamera,
} from '../../world/sets/press-start/press-start-layout';
import { createDropPoses, loaderDrops, type LoaderDrops } from '../../world/loader-game/loader-drops';
import { newTalkState, talkAction, talkState } from '../../world/sets/press-start/press-start-talk';

const RED = 8;
const frac = (n: number) => n - Math.floor(n);
const smooth = (u: number) => u * u * (3 - 2 * u);
/** Shortest signed turn from `a` to `b`. */
const delta = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

const HOLD_TURN = 0.12;
const HOLD_CHEER = 0.8;
const HOLD_JUMP = 0.92;

/** Cast of the gate: pairs talk in turns (schedule in press-start-talk.ts), the red one points at the hold pill; the hold turns everyone to the camera and ends in a cheer. */
export function createPressStartCast(drops: LoaderDrops = loaderDrops): (
  t: number,
  layout: ActorLayout,
  time: number,
  hold?: number,
  speed?: number,
) => readonly ActorPose[] {
  const poses: ActorPose[] = PRESS_ACTORS.map((a) => ({
    id: a.id,
    color: a.color,
    x: 0,
    y: 0,
    scale: a.scale,
    facing: 1,
    action: 'idle',
    phase: 0,
    opacity: 1,
    world: { x: a.x, z: a.z, y: a.y },
    ...(a.crowd ? { crowd: true } : {}),
  }));
  const dropPoses = createDropPoses();
  let all: readonly ActorPose[] = poses;
  let shownDrops = 0;
  const states = PRESS_GROUPS.map(() => newTalkState());
  const act = { action: 'idle' as ActorPose['action'], phase: 0 };
  const toCamera = PRESS_ACTORS.map((a) => pressYawToCamera(a.x, a.z));

  return (_t, _layout, time, hold = 0, speed = 0) => {
    const still = time === 0;
    PRESS_GROUPS.forEach((pair, g) => {
      const s = talkState(g, still ? 1.2 : time, states[g]);
      if (still) s.p = 0.3;
      for (const i of pair) {
        talkAction(s, i === s.speaker, time, act);
        if (still && act.action !== 'talk') {
          act.action = 'idle';
          act.phase = 0.3;
        }
        poses[i]!.action = act.action;
        poses[i]!.phase = act.phase;
      }
    });
    poses[RED]!.action = 'point';
    poses[RED]!.phase = still ? 1 : Math.min(1, time * 1.5 + 0.05);

    const k = smooth(Math.min(1, Math.max(0, (hold - HOLD_TURN) / 0.35)));
    const sway = speed * 0.27;
    poses.forEach((p, i) => {
      const yaw = PRESS_YAW[i]! + delta(PRESS_YAW[i]!, toCamera[i]!) * k + (i % 2 === 0 ? sway : -sway) * (1 - k);
      // The red one keeps its mirrored pose; everyone else is a plain yaw (turn = -yaw, facing 1).
      p.facing = i === RED ? -1 : 1;
      p.turn = i === RED ? yaw : -yaw;
      if (hold > HOLD_TURN && !still) {
        if (hold >= HOLD_JUMP) {
          p.action = 'jump';
          p.phase = frac(time * 2.4 + i * 0.11);
        } else if (hold >= HOLD_CHEER) {
          p.action = 'cheer';
          p.phase = frac(time * 1.8 + i * 0.13);
        } else if (i !== RED) {
          p.action = 'wave';
          p.phase = frac(time * 1.3 + i * 0.23);
        }
      }
    });
    if (drops.count !== shownDrops) {
      shownDrops = drops.count;
      all = [...poses, ...dropPoses.slice(0, shownDrops)];
    }
    for (let i = 0; i < shownDrops; i += 1) {
      const p = dropPoses[i]!;
      const w = p.world!;
      w.x = drops.bodies.x[i]!;
      w.y = drops.bodies.y[i]!;
      w.z = drops.bodies.z[i]!;
      p.color = drops.colorOf(i);
      p.turn = -pressYawToCamera(w.x, w.z);
      p.action = w.y > 0.02 ? 'jump' : 'idle';
      p.phase = w.y > 0.02 ? 0.5 : frac(time * 0.5 + i * 0.37);
      if (hold >= HOLD_JUMP && w.y <= 0.02) {
        p.action = 'jump';
        p.phase = frac(time * 2.4 + i * 0.11);
      } else if (hold >= HOLD_CHEER && w.y <= 0.02) {
        p.action = 'cheer';
        p.phase = frac(time * 1.8 + i * 0.13);
      }
    }
    return all;
  };
}
