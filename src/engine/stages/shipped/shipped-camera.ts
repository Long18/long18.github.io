import type { CameraShot } from '@long18/engine-world/camera-shot';
import { bakedShot, type BakedKey } from '../baked-camera';

/*
 * Zero's stage 2 camera, baked in `camera_2.glb` (490 frames at 30 fps, linear). Keys: frame, position, quaternion (x y z w).
 * The gate's shatter plays frames 0..142 (progress 0.2898); the stage then moves the progress to 0.2898 + t x 0.7102 x 0.9.
 */
const KEYS: readonly BakedKey[] = [
  [24, -0.0147, -0.003, 5.1791, 0, 0, 0.0013, 1],
  [57, -0.0147, -0.003, 5.7247, -0.0001, -0.0017, 0.0438, 0.999],
  [79, -0.0321, -0.0055, 5.6579, -0.0647, -0.0305, 0.1679, 0.9832],
  [101, -0.2564, -0.0225, 5.5423, -0.1319, -0.2411, 0.2884, 0.9172],
  [145, -0.4515, -0.0239, 5.3697, -0.1191, -0.4865, 0.2926, 0.8146],
  [222, -0.7034, 0.013, 4.8205, -0.2125, -0.7291, 0.2369, 0.6059],
  [288, -0.5149, 0.0833, 4.4084, -0.2238, -0.8615, 0.1079, 0.4428],
  [343, -0.2107, 0.1143, 4.2574, -0.1199, -0.9637, 0.015, 0.2382],
  [398, 0.0119, 0.1161, 4.091, -0.1106, -0.991, -0.0024, 0.0757],
  [453, 0.1275, 0.1276, 3.7747, -0.1101, -0.9938, -0.0077, 0.0104],
  [464, 0.1502, 0.1296, 3.6095, -0.1101, -0.9938, -0.0077, 0.0104],
];

const GATE = 0.2898;

/** Clip progress of Zero's stage 2 hand and camera at stage progress `t`. */
export const shippedProgress = (t: number): number => GATE + Math.min(1, Math.max(0, t)) * (1 - GATE) * 0.9;

const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 30, fitAspect: 16 / 9 };

/** The baked camera at stage progress `t`. */
export const createShippedCameraPath = (): ((t: number) => CameraShot) => (t) => bakedShot(KEYS, shippedProgress(t) * 490, scratch);
