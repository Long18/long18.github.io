/*
 * Beat sheet (local t = 1; pan drives the shot each frame)
 * | t window   | camera                 | subject     | actors        | props / text              |
 * | 0 (entry)  | tilted top-down Q9     | full map    | guide idle    | headline + hint at t=0    |
 * | ongoing    | pan/zoom from input    | pins thumbs | guide → pin   | card on tap (Q12)         |
 */
import type { CameraShot } from '../../world/camera-shot';
import type { Pan } from './explore-pan';

const TILT = (35 * Math.PI) / 180;
const MAP = 40;

/** Top-down explore camera from pan/zoom (same state as the old CSS map transform). */
export function exploreCameraShot(
  pan: Pan,
  bounds: { w: number; h: number },
  out: CameraShot,
): CameraShot {
  const w = Math.max(1, bounds.w);
  const h = Math.max(1, bounds.h);
  const zoom = Math.max(0.6, Math.min(3, pan.zoom));
  const dist = (MAP * 0.85) / zoom;
  const height = dist * Math.tan(TILT);
  const span = MAP / zoom;
  const tx = (-pan.x / w) * span;
  const tz = (-pan.y / h) * span;
  out.position[0] = tx;
  out.position[1] = height;
  out.position[2] = tz + dist;
  out.target[0] = tx;
  out.target[1] = 0;
  out.target[2] = tz;
  out.fov = 35;
  return out;
}