import type { CameraShot } from '@long18/engine-world/camera-shot';
import { exploreCameraShot } from './explore-camera';
import { START_ZOOM } from './explore-marker-spot';

/** Reference viewport for Q9 handoff tests and timeline end (matches common fidelity shots). */
export const HANDOFF_VIEW = { w: 1440, h: 900 } as const;

const OPEN_PAN = { x: 0, y: 0, zoom: START_ZOOM, vx: 0, vy: 0 };

/** Explore's first frame and Timeline's last frame (Q9). */
export function exploreHandoffShot(
  bounds: { w: number; h: number } = HANDOFF_VIEW,
  out: CameraShot,
): CameraShot {
  return exploreCameraShot(OPEN_PAN, bounds, out);
}