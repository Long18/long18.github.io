/*
 * Beat sheet (local t = 1; pan drives the shot each frame)
 * | t window   | camera                 | subject     | actors        | props / text              |
 * | 0 (entry)  | tilted top-down Q9, 50 deg     | full map    | guide idle    | headline + hint at t=0    |
 * | ongoing    | pan/zoom from input    | pins thumbs | guide → pin   | card on tap (Q12)         |
 */
import type { CameraShot } from '@long18/engine-world/camera-shot';
import { EXPLORE_TILT, exploreTilt } from '@long18/engine-world/sets/explore/explore-map-uv';
import type { Pan } from './explore-pan';

const MAP = 40;
/** At zoom 1 the camera stands this many map widths back: the whole island and its shore fit the frame. */
const OPEN_DIST = 1.2;
/** Eye distance at zoom 1: the wide-screen horizontal stand-back at the wide pitch; steeper pitches keep it. */
const EYE = (MAP * OPEN_DIST) / Math.cos(EXPLORE_TILT);
/** Narrow screens widen the vertical fov so the island keeps its full width (Q10). */
const FIT_ASPECT = 1.25;

/** Top-down explore camera from pan/zoom (same state as the old CSS map transform). */
export function exploreCameraShot(
  pan: Pan,
  bounds: { w: number; h: number },
  out: CameraShot,
): CameraShot {
  const w = Math.max(1, bounds.w);
  const h = Math.max(1, bounds.h);
  const zoom = Math.max(0.6, Math.min(3, pan.zoom));
  const tilt = exploreTilt(w);
  const dist = (EYE * Math.cos(tilt)) / zoom;
  const height = (EYE * Math.sin(tilt)) / zoom;
  // `pan` is a screen offset with the map's top-left as origin (explore-pan.ts); the camera aims at the map point under the screen centre.
  const tx = (((w / 2 - pan.x) / zoom / w) - 0.5) * MAP;
  const tz = (((h / 2 - pan.y) / zoom / h) - 0.5) * MAP;
  out.position[0] = tx;
  out.position[1] = height;
  out.position[2] = tz + dist;
  out.target[0] = tx;
  out.target[1] = 0;
  out.target[2] = tz;
  out.fov = 35;
  out.fitAspect = FIT_ASPECT;
  return out;
}