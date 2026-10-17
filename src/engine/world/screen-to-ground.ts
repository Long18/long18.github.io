import { type PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';

const raycaster = new Raycaster();
const ndc = new Vector2();
const hit = new Vector3();

/** Maps a CSS px point (section origin top-left, `y` at feet) through `camera` onto the ground plane y=0. */
export function screenToGround(
  camera: PerspectiveCamera,
  width: number,
  height: number,
  sectionOx: number,
  sectionOy: number,
  x: number,
  y: number,
): { x: number; z: number } {
  const px = sectionOx + x;
  const py = sectionOy + y;
  ndc.x = (px / width) * 2 - 1;
  ndc.y = -((py / height) * 2 - 1);
  raycaster.setFromCamera(ndc, camera);
  const dir = raycaster.ray.direction;
  const pos = raycaster.ray.origin;
  if (Math.abs(dir.y) < 1e-6) return { x: pos.x, z: pos.z };
  const t = -pos.y / dir.y;
  hit.copy(pos).addScaledVector(dir, t);
  return { x: hit.x, z: hit.z };
}