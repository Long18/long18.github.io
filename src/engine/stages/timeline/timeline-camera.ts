import { cameraAt, type CameraKey } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';

/*
 * Beat sheet (local t): 0-0.15 white cloud banks fill the frame; 0.15-0.75 they part to the sides and the aerial city shows below;
 * 0.75-1 the camera glides forward over the city.
 */
const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 38 };
const key = (t: number, y: number, z: number): CameraKey => ({ t, shot: { position: [0, y, z], target: [0, 0, z - 6], fov: 38 } });
const KEYS: readonly CameraKey[] = [key(0, 8, 9), key(0.5, 8.5, 7), key(1, 7, 2)];

/** Looks down at the city from above the clouds, gliding forward as the scroll ends. */
export const timelineCameraPath = (t: number): CameraShot => cameraAt(KEYS, t, scratch);
