import type { CameraShot } from '../../world/camera-shot';

/*
 * Zero's stage 1 camera, baked in `camera_1.glb` (557 frames at 30 fps, linear). Keys: frame, position, quaternion (x y z w).
 * Scroll maps to frame = hv(t, 0.01, 1) * 0.7 * 557, so the stage ends on frame 390; the hold gate plays the rest.
 */
const KEYS: readonly (readonly number[])[] = [
  [1, 1.1827, 0.9289, 0.3921, 0.0064, 0.7186, -0.0067, 0.6954],
  [40, 1.1835, 0.9872, 0.4523, -0.0329, 0.6817, 0.0172, 0.7307],
  [79, 1.2239, 0.7651, 0.8342, 0.1136, 0.4325, -0.1601, 0.88],
  [131, 1.1411, 0.6683, 0.9684, 0.1577, 0.3294, -0.1334, 0.9213],
  [183, 0.9605, 0.6569, 1.0916, 0.1769, 0.146, -0.0998, 0.9682],
  [235, 0.8991, 0.6346, 1.5089, 0.1196, -0.0152, -0.0697, 0.9903],
  [274, 0.8991, 0.6346, 1.5667, 0.0985, -0.0414, -0.0673, 0.992],
  [326, 0.8991, 0.6346, 1.5667, 0.0985, -0.0414, -0.0673, 0.992],
  [365, 0.8903, 0.6712, 1.4968, 0.0903, -0.0521, -0.1006, 0.9894],
  [391, 0.88, 0.7462, 1.4123, 0.0661, -0.0721, -0.1603, 0.9822],
  [469, 0.8697, 0.9437, 1.2695, -0.0192, -0.0763, -0.2099, 0.9746],
];

/** Frame of the baked clips at stage progress `t` (shared by the camera and both hands). */
export const playerFrame = (t: number): number => Math.min(1, Math.max(0, (t - 0.01) / 0.99)) * 0.7 * 557;

type Quat = [number, number, number, number];
const qa: Quat = [0, 0, 0, 1];

/** Spherical blend of two unit quaternions (written out, since the core and stage code imports no three.js). */
function slerp(a: Quat, b: Quat, u: number, out: Quat): Quat {
  let [bx, by, bz, bw] = b;
  let dot = a[0] * bx + a[1] * by + a[2] * bz + a[3] * bw;
  if (dot < 0) {
    [bx, by, bz, bw] = [-bx, -by, -bz, -bw];
    dot = -dot;
  }
  let wa = 1 - u;
  let wb = u;
  if (dot < 0.9995) {
    const th = Math.acos(dot);
    const s = Math.sin(th);
    wa = Math.sin((1 - u) * th) / s;
    wb = Math.sin(u * th) / s;
  }
  out[0] = a[0] * wa + bx * wb;
  out[1] = a[1] * wa + by * wb;
  out[2] = a[2] * wa + bz * wb;
  out[3] = a[3] * wa + bw * wb;
  const n = Math.hypot(out[0], out[1], out[2], out[3]);
  for (let k = 0; k < 4; k += 1) out[k]! /= n;
  return out;
}

/** The camera's view direction: (0, 0, -1) turned by `q`. */
function forward(q: Quat): [number, number, number] {
  const [x, y, z, w] = q;
  return [-(2 * (x * z + w * y)), -(2 * (y * z - w * x)), -(1 - 2 * (x * x + y * y))];
}
const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 30, fitAspect: 16 / 9 };

/** The baked camera at stage progress `t`: its position, and a target one unit along its view direction. */
export function playerCameraPath(t: number): CameraShot {
  const frame = playerFrame(t);
  let i = 0;
  while (i < KEYS.length - 2 && frame > KEYS[i + 1]![0]!) i += 1;
  const a = KEYS[i]!;
  const b = KEYS[i + 1]!;
  const u = Math.min(1, Math.max(0, (frame - a[0]!) / (b[0]! - a[0]!)));
  for (let k = 0; k < 3; k += 1) scratch.position[k] = a[1 + k]! + (b[1 + k]! - a[1 + k]!) * u;
  slerp([a[4]!, a[5]!, a[6]!, a[7]!], [b[4]!, b[5]!, b[6]!, b[7]!], u, qa);
  const f = forward(qa);
  scratch.target[0] = scratch.position[0] + f[0];
  scratch.target[1] = scratch.position[1] + f[1];
  scratch.target[2] = scratch.position[2] + f[2];
  return scratch;
}
