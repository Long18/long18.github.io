import { cameraAt, type CameraKey } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';

/*
 * Beat sheet (local t), from Zero's stage 3: the camera starts 0.19 from the first bill (x20 here) and pulls back to 2 over
 * t 0-0.35 while the bills burn in their own windows and tumble towards it; after the burn the clippings float in front.
 * Zero then rolls the camera and flies it down a tunnel; this camera holds back instead so the clippings stay in view.
 */
const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 30, fitAspect: 1.0 };
const key = (t: number, z: number): CameraKey => ({ t, shot: { position: [0, 1.9, z], target: [0, 1.9, 0], fov: 30, fitAspect: 1.0 } });
const KEYS: readonly CameraKey[] = [key(0, 3.8), key(0.35, 12), key(1, 12.5)];

export const stackCameraPath = (t: number): CameraShot => cameraAt(KEYS, t, scratch);
