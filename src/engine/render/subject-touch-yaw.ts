import { SUBJECT_TOUCH_CONFIG } from './subject-touch-config';

export type SubjectYawState = {
  offset: number;
  velocity: number;
};

export function resetSubjectYaw(state: SubjectYawState): void {
  state.offset = 0;
  state.velocity = 0;
}

export function dragSubjectYaw(
  state: SubjectYawState,
  deltaX: number,
  reducedMotion: boolean,
  gain = SUBJECT_TOUCH_CONFIG.yawRadiansPerPointer,
): void {
  const delta = deltaX * gain;
  if (reducedMotion) {
    state.offset += delta;
    state.velocity = 0;
    return;
  }
  state.offset += delta;
  state.velocity = delta / Math.max(1 / 60, 0.001);
}

export function stepSubjectYaw(
  state: SubjectYawState,
  dt: number,
  dragging: boolean,
  reducedMotion: boolean,
): void {
  if (dt <= 0) return;
  if (reducedMotion) {
    if (!dragging) state.offset = 0;
    state.velocity = 0;
    return;
  }
  if (dragging) return;
  const tau = SUBJECT_TOUCH_CONFIG.easeBackTimeConstantS;
  const k = 1 - Math.exp(-dt / tau);
  state.offset += (0 - state.offset) * k;
  const decay = Math.exp(-SUBJECT_TOUCH_CONFIG.inertiaDecayPerS * dt);
  state.velocity *= decay;
  state.offset += state.velocity * dt;
  if (Math.abs(state.offset) < 1e-5 && Math.abs(state.velocity) < 1e-5) {
    state.offset = 0;
    state.velocity = 0;
  }
}

export function pointerDragDistance(
  startX: number,
  startY: number,
  x: number,
  y: number,
): number {
  return Math.hypot(x - startX, y - startY);
}

export function isClickNotDrag(
  startX: number,
  startY: number,
  x: number,
  y: number,
  threshold = SUBJECT_TOUCH_CONFIG.dragClickThreshold,
): boolean {
  return pointerDragDistance(startX, startY, x, y) < threshold;
}