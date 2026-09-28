import { Vector3, type PerspectiveCamera } from 'three';

const goal = new Vector3();
const dir = new Vector3();

/** Index fingertip target in world space (prototype hand.js unproject). */
export function fingertipWorldFromNdc(
  camera: PerspectiveCamera,
  viewDistance: number,
  nx: number,
  ny: number,
  seen: boolean,
): Vector3 {
  const x = seen ? nx : 0;
  const y = seen ? ny : 0;
  goal.set(x, -y, 0.5).unproject(camera);
  dir.copy(goal).sub(camera.position).normalize().multiplyScalar(viewDistance).add(camera.position);
  return dir.clone();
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