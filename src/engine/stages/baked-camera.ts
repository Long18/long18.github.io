import type { CameraShot } from '@long18/engine-world/camera-shot';

/*
 * A camera baked in one of Zero's GLB files, as keys copied into code: frame, position (x y z), quaternion (x y z w), linear.
 * The stage code imports no three.js, so the quaternion blend is written out here.
 */
export type BakedKey = readonly number[];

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

/**
 * Roll that turns a camera aimed along `f` with world up +y onto the baked camera's own up (`q` applied to +y), as the
 * angle `rotateZ` takes after `lookAt`. Zero copies the whole quaternion, so without it stage 2's raised arm leans.
 */
function rollOf(q: Quat, f: readonly number[]): number {
  const [x, y, z, w] = q;
  const up = [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)];
  const len = Math.hypot(f[0]!, f[2]!);
  if (len < 1e-6) return 0; // looking straight up or down: lookAt has no level to roll from
  const right = [-f[2]! / len, 0, f[0]! / len];
  // level up = (-f) x right
  const lift = [-f[1]! * right[2]!, f[0]! * right[2]! - f[2]! * right[0]!, f[1]! * right[0]!];
  const dot = (a: number[], b: number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
  return Math.atan2(-dot(up, right), dot(up, lift));
}

/** The baked camera at `frame`: its position, a target one unit along its view direction, and its roll. */
export function bakedShot(keys: readonly BakedKey[], frame: number, out: CameraShot): CameraShot {
  let i = 0;
  while (i < keys.length - 2 && frame > keys[i + 1]![0]!) i += 1;
  const a = keys[i]!;
  const b = keys[i + 1]!;
  const u = Math.min(1, Math.max(0, (frame - a[0]!) / (b[0]! - a[0]!)));
  for (let k = 0; k < 3; k += 1) out.position[k] = a[1 + k]! + (b[1 + k]! - a[1 + k]!) * u;
  slerp([a[4]!, a[5]!, a[6]!, a[7]!], [b[4]!, b[5]!, b[6]!, b[7]!], u, qa);
  const f = forward(qa);
  out.target[0] = out.position[0] + f[0];
  out.target[1] = out.position[1] + f[1];
  out.target[2] = out.position[2] + f[2];
  out.roll = rollOf(qa, f);
  return out;
}
