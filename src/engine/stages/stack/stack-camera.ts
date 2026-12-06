import { cameraAt, type CameraKey } from '@long18/engine-world/camera-path';
import type { CameraShot } from '@long18/engine-world/camera-shot';

/*
 * Beat sheet (local t), from Zero's stage 3: the camera starts 0.19 from the first bill (x20 here) and pulls back to 2 over
 * t 0-0.35 while the bills burn in their own windows and tumble towards it. Zero then turns its camera round and flies it
 * down the tunnel; this camera holds at 2 and the set moves the tunnel, certificates and clippings past it instead.
 * The roll is Zero's; the turn round itself is the set's flight group, so only the roll eases back.
 */
const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 30, fitAspect: 1.0 };
const key = (t: number, z: number): CameraKey => ({ t, shot: { position: [0, 1.9, z], target: [0, 1.9, 0], fov: 30, fitAspect: 1.0 } });
const KEYS: readonly CameraKey[] = [key(0, 3.8), key(0.35, 40), key(1, 40)];

const easeInOutQuad = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/** Zero's roll: 0 to 90 degrees with the pull-back (t 0-0.35), then back to level as its camera turns round (t 0.35-0.385). */
export function stackRoll(t: number): number {
  const quarter = Math.PI / 2;
  if (t <= 0.35) return quarter * (t / 0.35);
  return quarter * (1 - easeInOutQuad(Math.min(1, (t - 0.35) / 0.035)));
}

export const stackCameraPath = (t: number): CameraShot => {
  cameraAt(KEYS, t, scratch);
  scratch.roll = stackRoll(Math.min(1, Math.max(0, t)));
  return scratch;
};
