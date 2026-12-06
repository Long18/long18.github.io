/** Smoothing per 60 Hz frame; why.zero uses 0.1 for its scroll velocity. */
const SMOOTH_PER_FRAME = 0.1;
const FRAME_MS = 1000 / 60;
/** Scroll speed (vh per second) that maps to a full 1 in `velocityVar`. */
export const VELOCITY_REF_VH_S = 80;

/** Smoothed scroll speed in vh per second: eases `prev` toward the speed implied by this frame's movement. */
export function stepVelocity(prev: number, deltaVh: number, dtMs: number): number {
  if (dtMs <= 0) return prev;
  const instant = (deltaVh / dtMs) * 1000;
  const k = 1 - (1 - SMOOTH_PER_FRAME) ** (dtMs / FRAME_MS);
  return prev + (instant - prev) * k;
}

/** Velocity as a -1..1 value the DOM layer can multiply into a skew or blur. */
export function velocityVar(vhPerSecond: number): number {
  return Math.min(1, Math.max(-1, vhPerSecond / VELOCITY_REF_VH_S));
}
