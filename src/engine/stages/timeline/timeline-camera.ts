/*
 * Beat sheet (local t 0..1)
 * | t window   | camera              | subject              | actors              | props / text        |
 * | 0..0.12    | chase behind runner   | road + first sign    | runner run           | year meter on (Q1)  |
 * | 0.10..0.88 | chase, lag dolly    | signposts in depth   | spawn jump/wave/sign | tip per active year |
 * | 0.78..1    | crane to map tilt   | road end → map match | runner idle          | handoff to Explore  |
 */
import { cameraAt, type CameraKey } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';
import { roadPoint, roadTangent } from '../../world/sets/timeline/timeline-road-curve';
import { exploreHandoffShot, HANDOFF_VIEW } from '../explore/explore-handoff-shot';

const BEHIND = 7.8;
const LIFT = 3.4;
const LAG = 0.07;
/** The camera aims this far down the road, so the next sign is in view ahead of the runner. */
const LOOK = 0.05;
/** Chase sits left of the ribbon; target leads right so the road reads in the free column (Q10). */
const FRAME_LEAD = 0;
const FRAME_CAM = 0;
const HANDOFF = 0.78;
const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 38 };
const hand: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 35 };

const chaseAt = (t: number): CameraShot => {
  const ahead = roadPoint(Math.min(1, t + LOOK));
  const base = roadPoint(Math.max(0, t - LAG));
  const tan = roadTangent(Math.max(0, t - LAG));
  scratch.position[0] = base.x - tan.dx * BEHIND + FRAME_CAM;
  scratch.position[1] = LIFT + base.y;
  scratch.position[2] = base.z - tan.dz * BEHIND;
  scratch.target[0] = ahead.x + FRAME_LEAD;
  scratch.target[1] = 0.5 + ahead.y;
  scratch.target[2] = ahead.z;
  scratch.fov = 40;
  return scratch;
};

const lerpShot = (a: CameraShot, b: CameraShot, u: number, out: CameraShot): CameraShot => {
  const mix = (x: number, y: number) => x + (y - x) * u;
  out.position[0] = mix(a.position[0], b.position[0]);
  out.position[1] = mix(a.position[1], b.position[1]);
  out.position[2] = mix(a.position[2], b.position[2]);
  out.target[0] = mix(a.target[0], b.target[0]);
  out.target[1] = mix(a.target[1], b.target[1]);
  out.target[2] = mix(a.target[2], b.target[2]);
  out.fov = mix(a.fov, b.fov);
  return out;
};

const keys: readonly CameraKey[] = Array.from({ length: 11 }, (_, i) => {
  const s = chaseAt(i / 10);
  return {
    t: i / 10,
    shot: {
      position: [s.position[0], s.position[1], s.position[2]],
      target: [s.target[0], s.target[1], s.target[2]],
      fov: s.fov,
    },
  };
});

/** Chase camera behind the runner; the last segment eases into Explore's opening tilt (Q9). */
export function timelineCameraPath(t: number): CameraShot {
  exploreHandoffShot(HANDOFF_VIEW, hand);
  if (t >= 1) return exploreHandoffShot(HANDOFF_VIEW, scratch);
  if (t <= HANDOFF) return cameraAt(keys, t, scratch);
  const u = (t - HANDOFF) / (1 - HANDOFF);
  const eased = u * u * (3 - 2 * u);
  const chase = cameraAt(keys, t, scratch);
  return lerpShot(chase, hand, eased, scratch);
}