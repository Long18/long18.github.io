import { Vector3, type PerspectiveCamera } from 'three';

const goal = new Vector3();

/** Index fingertip target in world space (prototype hand.js unproject). Writes into `out`. */
export function fingertipWorldFromNdc(
  camera: PerspectiveCamera,
  viewDistance: number,
  nx: number,
  ny: number,
  seen: boolean,
  out: Vector3,
): void {
  const x = seen ? nx : 0;
  const y = seen ? ny : 0;
  goal.set(x, -y, 0.5).unproject(camera);
  out.copy(goal).sub(camera.position).normalize().multiplyScalar(viewDistance).add(camera.position);
}

const DEMO_SWEEP_S = 2; // `draw-demo-sweep` in hud-draw.css
const DEMO_RADIUS_NDC = 0.2; // 10vh as a share of the half height
const DEMO_CAP_PX = 88; // 5.5rem at the 16px root, matching `--gate-size`
const demoPoint = { x: 0, y: 0 };

/** HUD ring radius in NDC: `min(10vh, 5.5rem)` over half the viewport height. */
export function demoRadiusNdc(heightPx: number): number {
  if (heightPx <= 880) return DEMO_RADIUS_NDC;
  return (DEMO_CAP_PX * 2) / heightPx;
}

/**
 * Where the fingertip draws the HUD's demo ring at `timeS`, in the same NDC as
 * `fingertipWorldFromNdc` (y grows downward). Starts at the top, turns clockwise,
 * eased like `--ease-in-out`. Returns a shared object; copy it if you keep it.
 * Pass the viewport height so a tall screen keeps the 5.5rem cap.
 */
export function demoCircleNdc(timeS: number, aspect: number, heightPx = 0): { x: number; y: number } {
  const radius = demoRadiusNdc(heightPx);
  const u = (((timeS / DEMO_SWEEP_S) % 1) + 1) % 1;
  const eased = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
  const angle = eased * Math.PI * 2;
  demoPoint.x = (Math.sin(angle) * radius) / aspect;
  demoPoint.y = -Math.cos(angle) * radius;
  return demoPoint;
}

export function easeToward(
  current: Vector3,
  target: Vector3,
  easePerFrame: number,
  dt: number,
  snap: boolean,
): void {
  if (snap) {
    current.copy(target);
    return;
  }
  const k = 1 - (1 - easePerFrame) ** (dt * 60);
  current.lerp(target, k);
}