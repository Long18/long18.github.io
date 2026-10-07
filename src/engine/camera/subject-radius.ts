import { Box3, type Object3D, Sphere } from 'three';

const box = new Box3();
const sphere = new Sphere();

/** World-space bounding-sphere radius of visible content (Port `fit` uses radius 1). */
export function measureSubjectRadius(objects: readonly Object3D[]): number {
  box.makeEmpty();
  for (const obj of objects) {
    box.expandByObject(obj);
  }
  if (box.isEmpty()) return 1;
  box.getBoundingSphere(sphere);
  return Math.max(sphere.radius, 1e-4);
}