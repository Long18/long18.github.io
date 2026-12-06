import type { CameraShot } from '@long18/engine-world/camera-shot';

export type CameraKey = { readonly t: number; readonly shot: CameraShot };

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Smoothstep between 0 and 1. */
const ease = (u: number) => u * u * (3 - 2 * u);

const copyShot = (from: CameraShot, to: CameraShot): CameraShot => {
  to.position[0] = from.position[0];
  to.position[1] = from.position[1];
  to.position[2] = from.position[2];
  to.target[0] = from.target[0];
  to.target[1] = from.target[1];
  to.target[2] = from.target[2];
  to.fov = from.fov;
  to.fitAspect = from.fitAspect;
  return to;
};

/** Piecewise smoothstep along `keys` by progress `t`; clamps before the first and after the last key. */
export function cameraAt(
  keys: readonly CameraKey[],
  t: number,
  out: CameraShot = {
    position: [0, 0, 0],
    target: [0, 0, 0],
    fov: 35,
  },
): CameraShot {
  if (keys.length === 0) return out;
  if (t <= keys[0].t) return copyShot(keys[0].shot, out);
  const last = keys[keys.length - 1];
  if (t >= last.t) return copyShot(last.shot, out);
  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t < a.t || t > b.t) continue;
    const span = b.t - a.t;
    const u = span === 0 ? 0 : ease((t - a.t) / span);
    out.position[0] = lerp(a.shot.position[0], b.shot.position[0], u);
    out.position[1] = lerp(a.shot.position[1], b.shot.position[1], u);
    out.position[2] = lerp(a.shot.position[2], b.shot.position[2], u);
    out.target[0] = lerp(a.shot.target[0], b.shot.target[0], u);
    out.target[1] = lerp(a.shot.target[1], b.shot.target[1], u);
    out.target[2] = lerp(a.shot.target[2], b.shot.target[2], u);
    out.fov = lerp(a.shot.fov, b.shot.fov, u);
    out.fitAspect = a.shot.fitAspect;
    return out;
  }
  return copyShot(last.shot, out);
}