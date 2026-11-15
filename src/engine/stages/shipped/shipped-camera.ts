import { cameraAt, type CameraKey } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';

/*
 * Beat sheet (local t): 0-0.3 the hand rises in the red hall; 0.3-0.75 the glass in front of it breaks and the stats ride the shards;
 * 0.75-1 the hand and loose shards remain while stage 3 comes up.
 */
const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 38, fitAspect: 1.0 };
const KEYS: readonly CameraKey[] = [
  { t: 0, shot: { position: [0, 2.6, 12], target: [0, 1.7, 0], fov: 38, fitAspect: 1.0 } },
  { t: 0.5, shot: { position: [0, 2.6, 11], target: [0, 1.8, 0.4], fov: 38, fitAspect: 1.0 } },
  { t: 1, shot: { position: [0, 2.6, 10], target: [0, 1.8, 0.4], fov: 38, fitAspect: 1.0 } },
];

/** A near-front view of the hand with the glass in front; it pushes in slowly while the glass breaks. */
export const createShippedCameraPath = (): ((t: number) => CameraShot) => (t) => cameraAt(KEYS, t, scratch);
