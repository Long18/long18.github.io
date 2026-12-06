import type { CameraShot } from '@long18/engine-world/camera-shot';
import { bakedShot, type BakedKey } from '../baked-camera';

/*
 * Zero's stage 1 camera, baked in `camera_1.glb` (557 frames at 30 fps, linear). Keys: frame, position, quaternion (x y z w).
 * Scroll maps to frame = hv(t, 0.01, 1) * 0.7 * 557, so the stage ends on frame 390; the hold gate plays the rest.
 */
const KEYS: readonly BakedKey[] = [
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

const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 30, fitAspect: 16 / 9 };

/** The baked camera at stage progress `t`. */
export const playerCameraPath = (t: number): CameraShot => bakedShot(KEYS, playerFrame(t), scratch);
