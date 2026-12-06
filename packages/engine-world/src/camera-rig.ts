import type { CameraShot } from '@long18/engine-world/camera-shot';

const HOLD_END_STAGES = new Set(['shipped', 'stack']);

/** Frame-rate-independent lerp factor; `k` is per frame at 60 Hz. */
export function easeAt60(kPerFrame: number, dt: number): number {
  return 1 - (1 - kPerFrame) ** (dt * 60);
}

/** Ease pointer toward targets each tick (k = 0.08 at 60 Hz). */
export function easePointer(
  current: { x: number; y: number },
  target: { x: number; y: number },
  k: number,
  dt: number,
): void {
  const a = easeAt60(k, dt);
  current.x += (target.x - current.x) * a;
  current.y += (target.y - current.y) * a;
}

/** 0 under reduced motion, coarse pointers, or late hold fade; press-start keeps full influence. */
export function pointerInfluence(
  stageId: string,
  localT: number,
  reducedMotion: boolean,
  coarsePointer: boolean,
): number {
  if (reducedMotion || coarsePointer) return 0;
  if (stageId === 'press-start' || !HOLD_END_STAGES.has(stageId)) return 1;
  if (localT <= 0.85) return 1;
  if (localT >= 1) return 0;
  return 1 - (localT - 0.85) / 0.15;
}

/** Offset camera position from eased pointer; target and fov stay on `shot`. */
export function applyRig(
  shot: CameraShot,
  pointer: { x: number; y: number },
  influence: number,
  out: CameraShot,
  amplitude = 0.35,
): CameraShot {
  const w = influence * amplitude;
  out.fov = shot.fov;
  out.fitAspect = shot.fitAspect;
  out.roll = shot.roll;
  out.target[0] = shot.target[0];
  out.target[1] = shot.target[1];
  out.target[2] = shot.target[2];
  out.position[0] = shot.position[0] + pointer.x * w;
  out.position[1] = shot.position[1] + -pointer.y * 0.6 * w;
  out.position[2] = shot.position[2];
  return out;
}