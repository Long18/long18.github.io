import { effectiveFov, type CameraShot } from '../../camera-shot';

/** World diameter of a pin's ink-rimmed board at scale 1. */
export const BOARD_D = 1;
/** Height of the board centre above the pin's foot at scale 1. */
export const POLE_H = 0.9;

/** Wide and narrow board sizes in screen px (owner rule: at least 56 px at 1440, at least 44 px at 500). */
export const BOARD_PX_WIDE = 60;
export const BOARD_PX_NARROW = 45;

export const boardTargetPx = (viewportW: number) => (viewportW >= 768 ? BOARD_PX_WIDE : BOARD_PX_NARROW);

/** Height of the board centre above the foot, in scale-1 units. */
const BOARD_UP = POLE_H + BOARD_D * 0.4;

/**
 * Scale that makes the board `boardTargetPx` on screen at its own depth in front of the camera, so every pin, near or
 * far, keeps the same readable size at any zoom. `(wx, wy, wz)` is the pin's foot. Pure; the set calls it per pin per frame.
 */
export function pinScaleAt(shot: CameraShot, bounds: { w: number; h: number }, wx: number, wy: number, wz: number): number {
  const w = Math.max(1, bounds.w);
  const h = Math.max(1, bounds.h);
  const fov = effectiveFov(shot, w / h);
  const fx = shot.target[0] - shot.position[0];
  const fy = shot.target[1] - shot.position[1];
  const fz = shot.target[2] - shot.position[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  // Depth along the view axis (what sets on-screen size) of the foot; the board sits `BOARD_UP * k` higher, i.e. nearer.
  const foot = ((wx - shot.position[0]) * fx + (wy - shot.position[1]) * fy + (wz - shot.position[2]) * fz) / fl;
  const a = (boardTargetPx(w) * 2 * Math.tan((fov * Math.PI) / 360)) / (h * BOARD_D);
  const b = BOARD_UP * (-fy / fl);
  return (a * Math.max(0.5, foot)) / (1 + a * b);
}

/** World y of the board centre for a pin whose foot is at `foot` drawn at `scale` (the DOM card anchors here). */
export const pinBoardY = (foot: number, scale: number) => foot + scale * BOARD_UP;

/** Ground height the card anchor assumes when the set's real height is not at hand (island top plus a slab). */
export const PIN_FOOT_GUESS = 0.55;
