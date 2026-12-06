import type { ActorLayout, ActorPose } from '@long18/engine-world/actors/actor-types';
import { walkPhase } from '@long18/engine-world/actors/walk-phase';
import { type Pt } from '@long18/engine-world/sets/explore/explore-geometry';
import { curveAt, curveLength, timeRoadCurve } from '@long18/engine-world/sets/explore/explore-road-curve';
import { exploreTownRef } from '@long18/engine-world/sets/explore/explore-town';
import { exploreOpenPinRef } from './explore-open-pin';

const PROFILE = 1.1;
/** Where on the road the guide waits before a building opens, and how far short of a building it stops. */
const HOME_S = 0.6;
const STAND_BACK = 1.3;
/** Walking pace in world units per second; long trips speed up so the whole road takes about four seconds. */
const PACE = 8;
const TRIP_SECONDS = 4;
/** One world unit in px of walking, so the feet do not skate. */
const STRIDE_PX = 36;
const frac = (n: number) => n - Math.floor(n);

/** Arc length of the point on `line` nearest to (x, z); coarse is enough for where the guide stops. */
function nearestS(line: Pt[], x: number, z: number): number {
  let s = 0;
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < line.length; i += 1) {
    if (i > 0) s += Math.hypot(line[i]![0] - line[i - 1]![0], line[i]![1] - line[i - 1]![1]);
    const d = Math.hypot(line[i]![0] - x, line[i]![1] - z);
    if (d < bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

/** Red guide: waits at the harbour (the road's start), walks the road to stand by the open building and points at it. */
export function createExploreCast(): (t: number, layout: ActorLayout, time: number) => readonly ActorPose[] {
  const fallback = timeRoadCurve([]);
  let s = HOME_S;
  let goal = HOME_S;
  let last = Number.NaN;
  const home = curveAt(fallback, HOME_S);
  const guide: ActorPose = {
    id: 'guide',
    color: 'red',
    x: 0,
    y: 0,
    scale: 1,
    facing: 1,
    action: 'idle',
    phase: 0,
    opacity: 1,
    world: { x: home.x, z: home.z },
  };
  const all = [guide];
  return (_t, _layout, time) => {
    const curve = exploreTownRef.current?.curve ?? fallback;
    const dt = Number.isFinite(last) ? Math.min(0.1, Math.max(0, time - last)) : 0;
    last = time;
    const pin = exploreOpenPinRef.world;
    if (pin) goal = Math.max(0, nearestS(curve, pin.x, pin.z) - STAND_BACK);
    const left = goal - s;
    const step = Math.min(Math.abs(left), Math.max(PACE, Math.abs(left) / TRIP_SECONDS) * dt);
    const along = curveAt(curve, s);
    if (Math.abs(left) > 0.05) {
      s += Math.sign(left) * step;
      guide.action = 'walk';
      guide.facing = (along.tx * Math.sign(left)) >= 0 ? 1 : -1;
      guide.phase = walkPhase(s * STRIDE_PX);
      guide.turn = undefined;
    } else if (pin) {
      guide.facing = pin.x < along.x ? -1 : 1;
      guide.action = 'point';
      guide.phase = 1;
      guide.turn = PROFILE;
    } else {
      guide.facing = 1;
      guide.action = 'idle';
      guide.phase = frac(time * 0.5);
      guide.turn = undefined;
    }
    const at = curveAt(curve, Math.min(s, curveLength(curve)));
    guide.world = { x: at.x, z: at.z };
    return all;
  };
}
