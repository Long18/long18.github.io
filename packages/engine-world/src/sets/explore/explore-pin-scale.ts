import { effectiveFov, type CameraShot } from '@long18/engine-world/camera-shot';

/** World width of a shop sign at scale 1 and the height of its centre above the building's foot. */
export const BOARD_D = 1.6;
export const SIGN_H = 1;
export const LEG_H = 0.1;
export const SIGN_UP = LEG_H + SIGN_H / 2;
/** How far in front of the building (towards the camera, +z) the sign stands, at scale 1. */
export const SIGN_Z = 1.9;

/** Wide and narrow sign sizes in screen px (owner rule: at least 56 px at 1440, at least 44 px at 500). */
export const BOARD_PX_WIDE = 60;
export const BOARD_PX_NARROW = 45;

export const boardTargetPx = (viewportW: number) => (viewportW >= 768 ? BOARD_PX_WIDE : BOARD_PX_NARROW);

/**
 * Scale that makes a flat plate `width` world units wide (at scale 1), centred `up` above the foot, `px` wide on screen at
 * its own depth, so near and far plates keep one readable size at any zoom. `(wx, wy, wz)` is the foot. Pure; called per item per frame.
 */
export function screenScaleAt(
  shot: CameraShot,
  bounds: { w: number; h: number },
  wx: number,
  wy: number,
  wz: number,
  px: number,
  width: number,
  up: number,
): number {
  const w = Math.max(1, bounds.w);
  const h = Math.max(1, bounds.h);
  const fov = effectiveFov(shot, w / h);
  const fx = shot.target[0] - shot.position[0];
  const fy = shot.target[1] - shot.position[1];
  const fz = shot.target[2] - shot.position[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  // Depth along the view axis (what sets on-screen size) of the foot; the plate sits `up * k` higher, i.e. nearer.
  const foot = ((wx - shot.position[0]) * fx + (wy - shot.position[1]) * fy + (wz - shot.position[2]) * fz) / fl;
  const a = (px * 2 * Math.tan((fov * Math.PI) / 360)) / (h * width);
  const b = up * (-fy / fl);
  return (a * Math.max(0.5, foot)) / (1 + a * b);
}

/** Scale of a building's shop sign: `boardTargetPx` wide on screen. */
export const pinScaleAt = (shot: CameraShot, bounds: { w: number; h: number }, wx: number, wy: number, wz: number) =>
  screenScaleAt(shot, bounds, wx, wy, wz, boardTargetPx(bounds.w), BOARD_D, SIGN_UP);

/** World y of the sign centre for a building whose foot is at `foot` drawn at `scale` (the DOM card anchors here). */
export const pinBoardY = (foot: number, scale: number) => foot + scale * SIGN_UP;

/** Ground height the card anchor assumes when the set's real height is not at hand (island top plus a slab). */
export const PIN_FOOT_GUESS = 0.55;
