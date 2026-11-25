/** World camera pose; pure data, no three.js. */
export type CameraShot = {
  position: [x: number, y: number, z: number];
  target: [x: number, y: number, z: number];
  fov: number;
  /** Aspect the shot is composed for; narrower viewports widen the vertical fov so the horizontal view stays the same. */
  fitAspect?: number;
  /** Roll about the view direction in radians, after aiming at the target (Zero's stage 3 turns its camera 90 degrees). */
  roll?: number;
};

/** Vertical fov to render `shot` at `aspect`. */
export function effectiveFov(shot: CameraShot, aspect: number): number {
  const fit = shot.fitAspect;
  if (!fit || aspect >= fit) return shot.fov;
  return (2 * Math.atan(Math.tan((shot.fov * Math.PI) / 360) * (fit / aspect)) * 180) / Math.PI;
}