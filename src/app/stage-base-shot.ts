import { cameraAt } from '@long18/engine-world/camera-path';
import type { CameraShot } from '@long18/engine-world/camera-shot';

const SHOT: CameraShot = { position: [0, 9, 16], target: [0, 1, 0], fov: 35 };

/** The stage's own camera path at `t`, else its default keys, else a fixed shot. */
export function stageBaseShot(
  path: ((t: number) => CameraShot) | undefined,
  keys: Parameters<typeof cameraAt>[0] | undefined,
  t: number,
): CameraShot {
  return path ? path(t) : keys ? cameraAt(keys, t, SHOT) : SHOT;
}
