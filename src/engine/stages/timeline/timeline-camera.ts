import type { CameraShot } from '@long18/engine-world/camera-shot';

/*
 * Zero's stage 4 camera stands still at the origin looking down -z (fov 30); the clouds and the city move instead
 * (see `timeline-set.ts`).
 */
const SHOT: CameraShot = { position: [0, 0, 0], target: [0, 0, -1], fov: 30, fitAspect: 16 / 9 };

/** The fixed shot of Zero's cloud and city beat. */
export const timelineCameraPath = (): CameraShot => SHOT;
