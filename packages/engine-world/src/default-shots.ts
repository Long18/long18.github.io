import type { CameraKey } from '@long18/engine-world/camera-path';
import type { CameraShot } from '@long18/engine-world/camera-shot';

const TGT: CameraShot['target'] = [0, 1, 0];

const dollied: (z0: number, z1: number) => readonly CameraKey[] = (z0, z1) => [
  { t: 0, shot: { position: [0, 9, z0], target: TGT, fov: 35 } },
  { t: 1, shot: { position: [0, 7, z1], target: TGT, fov: 35 } },
];

/** One gentle dolly per stage until W5–W7 tune each set. */
export const defaultCameraKeys: Record<string, readonly CameraKey[]> = {
  'press-start': dollied(16, 12),
  player: dollied(16, 12),
  shipped: dollied(17, 13),
  stack: dollied(18, 14),
  timeline: dollied(17, 13),
  explore: dollied(15, 11),
};