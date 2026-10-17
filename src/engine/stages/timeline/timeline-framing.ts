import type { CameraShot } from '../../world/camera-shot';
import { roadPoint } from '../../world/sets/timeline/timeline-road-curve';

const SUBJECT_H = 2.2;

export type Viewport = { w: number; h: number };
export type Rect = { left: number; top: number; right: number; bottom: number };

/** DOM headline + left panel safe zones (Q10). */
export function timelineFreeArea(viewport: Viewport): Rect {
  if (viewport.w >= 900) {
    return {
      left: viewport.w * 0.36,
      top: viewport.h * 0.1,
      right: viewport.w - 8,
      bottom: viewport.h - 8,
    };
  }
  return {
    left: 8,
    top: viewport.h * 0.14,
    right: viewport.w - 8,
    bottom: viewport.h * 0.72,
  };
}

function project(shot: CameraShot, aspect: number, p: [number, number, number]): { x: number; y: number } {
  const [px, py, pz] = shot.position;
  const [tx, ty, tz] = shot.target;
  let fx = tx - px;
  let fy = ty - py;
  let fz = tz - pz;
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl;
  fy /= fl;
  fz /= fl;
  let rx = fz;
  let ry = 0;
  let rz = -fx;
  const rl = Math.hypot(rx, ry, rz) || 1;
  rx /= rl;
  ry /= rl;
  rz /= rl;
  const uxn = ry * fz - rz * fy;
  const uyn = rz * fx - rx * fz;
  const uzn = rx * fy - ry * fx;
  const lx = p[0] - px;
  const ly = p[1] - py;
  const lz = p[2] - pz;
  const cx = lx * rx + ly * ry + lz * rz;
  const cy = lx * uxn + ly * uyn + lz * uzn;
  const cz = lx * fx + ly * fy + lz * fz;
  if (cz <= 0.02) return { x: -1, y: -1 };
  const tan = Math.tan((shot.fov * Math.PI) / 360);
  const ndcX = cx / (cz * tan * aspect);
  const ndcY = cy / (cz * tan);
  return { x: (ndcX + 1) * 0.5, y: (1 - ndcY) * 0.5 };
}

/** Runner feet and head in viewport px for progress `t`. */
export function timelineSubjectBox(shot: CameraShot, t: number, viewport: Viewport): Rect {
  const aspect = viewport.w / viewport.h;
  const foot = roadPoint(t);
  const head: [number, number, number] = [foot.x, foot.y + SUBJECT_H, foot.z];
  const a = project(shot, aspect, [foot.x, foot.y, foot.z]);
  const b = project(shot, aspect, head);
  const sx = a.x * viewport.w;
  const sy = a.y * viewport.h;
  const tx = b.x * viewport.w;
  const ty = b.y * viewport.h;
  return {
    left: Math.min(sx, tx),
    top: Math.min(sy, ty),
    right: Math.max(sx, tx),
    bottom: Math.max(sy, ty),
  };
}