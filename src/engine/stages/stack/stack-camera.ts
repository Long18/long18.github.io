import { cameraAt, type CameraKey } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';

/* Beat sheet (local t): the giant bill fills the frame; from 0.25 its rim burns inwards and the small bills fall past it; at 0.9 the camera has pushed in for the hold. */
const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 38, fitAspect: 1.0 };
const key = (t: number, z: number): CameraKey => ({ t, shot: { position: [0, 2.1, z], target: [0, 1.9, 0], fov: 38, fitAspect: 1.0 } });
const KEYS: readonly CameraKey[] = [key(0, 11), key(0.5, 10), key(1, 8.5)];

export const stackCameraPath = (t: number): CameraShot => cameraAt(KEYS, t, scratch);
