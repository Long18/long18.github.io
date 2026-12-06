import { type PerspectiveCamera, Raycaster, Vector2 } from 'three';

export type WorldRay = { ox: number; oy: number; oz: number; dx: number; dy: number; dz: number };

const caster = new Raycaster();
const ndc = new Vector2();

/** World ray through a viewport point of `canvas`, written into `out`. */
export function cameraRay(camera: PerspectiveCamera, canvas: HTMLCanvasElement, clientX: number, clientY: number, out: WorldRay): void {
  const box = canvas.getBoundingClientRect();
  ndc.set(((clientX - box.left) / (box.width || 1)) * 2 - 1, -(((clientY - box.top) / (box.height || 1)) * 2 - 1));
  caster.setFromCamera(ndc, camera);
  const { origin, direction } = caster.ray;
  out.ox = origin.x;
  out.oy = origin.y;
  out.oz = origin.z;
  out.dx = direction.x;
  out.dy = direction.y;
  out.dz = direction.z;
}
