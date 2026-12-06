import { effectiveFov, type CameraShot } from '@long18/engine-world/camera-shot';
import { EXPLORE_MAP_SIZE } from '@long18/engine-world/sets/explore/explore-map-uv';
export type Viewport = { w: number; h: number };
export type Rect = { left: number; top: number; right: number; bottom: number };

/** Explore is full-bleed inside the 10 px frame (Q12); only the headline band is blocked. */
export function exploreFreeArea(viewport: Viewport): Rect {
  return {
    left: 12,
    top: viewport.h * 0.08,
    right: viewport.w - 12,
    bottom: viewport.h - 12,
  };
}

function project(shot: CameraShot, aspect: number, p: [number, number, number], viewport: Viewport): { x: number; y: number } {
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
  const tan = Math.tan((effectiveFov(shot, aspect) * Math.PI) / 360);
  const ndcX = cx / (cz * tan * aspect);
  const ndcY = cy / (cz * tan);
  return { x: (ndcX + 1) * 0.5 * viewport.w, y: (1 - ndcY) * 0.5 * viewport.h };
}

/** Map ground footprint projected to screen px. */
export function exploreSubjectBox(shot: CameraShot, viewport: Viewport): Rect {
  const aspect = viewport.w / viewport.h;
  const h = EXPLORE_MAP_SIZE * 0.5;
  const corners: [number, number, number][] = [
    [-h, 0, -h],
    [h, 0, h],
    [-h, 0, h],
    [h, 0, -h],
  ];
  const pts = corners.map((c) => project(shot, aspect, c, viewport));
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}