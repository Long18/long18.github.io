import { Box3, Group, Mesh, Object3D, Sphere, Vector3 } from 'three';

const _worldBox = new Box3();
const _centerLocal = new Vector3();

function prepareGeometryBounds(root: Object3D): void {
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    mesh.geometry.computeBoundingBox();
  });
  root.updateWorldMatrix(true, true);
}

/** Merges precise geometry bounds for `root` and its descendants into `target`. */
export function expandObjectBounds(target: Box3, root: Object3D): void {
  prepareGeometryBounds(root);
  target.makeEmpty();
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const geomBox = mesh.geometry.boundingBox;
    if (geomBox && !geomBox.isEmpty()) {
      _worldBox.copy(geomBox).applyMatrix4(mesh.matrixWorld);
      target.union(_worldBox);
      return;
    }
    _worldBox.setFromObject(mesh);
    if (!_worldBox.isEmpty() && Number.isFinite(_worldBox.min.x)) {
      target.union(_worldBox);
    }
  });
}

export type AssemblyMeasure = {
  radius: number;
  center: Vector3;
};

/** World-space bounding-sphere radius and centre for assembly fitting. */
export function measureAssemblyBounds(root: Object3D): AssemblyMeasure {
  const box = new Box3();
  expandObjectBounds(box, root);
  if (
    box.isEmpty() ||
    !Number.isFinite(box.min.x) ||
    !Number.isFinite(box.max.x)
  ) {
    return { radius: 0, center: new Vector3() };
  }
  const sphere = box.getBoundingSphere(new Sphere());
  const radius = sphere.radius;
  if (!Number.isFinite(radius) || radius < 1e-6) {
    return { radius: 0, center: new Vector3() };
  }
  root.updateWorldMatrix(true, true);
  _centerLocal.copy(sphere.center);
  root.worldToLocal(_centerLocal);
  if (
    !Number.isFinite(_centerLocal.x) ||
    !Number.isFinite(_centerLocal.y) ||
    !Number.isFinite(_centerLocal.z)
  ) {
    return { radius: 0, center: new Vector3() };
  }
  return { radius, center: _centerLocal.clone() };
}

/** Port scene.js `fit`: center the assembly and scale so its bounding sphere has radius 1. */
export function fitAssembly(inner: Object3D): { group: Group; unit: number } {
  const { radius, center } = measureAssemblyBounds(inner);
  const group = new Group();
  if (radius <= 0) {
    group.add(inner);
    return { group, unit: 0 };
  }

  const unitScale = 1 / radius;
  if (!Number.isFinite(unitScale) || unitScale <= 0) {
    group.add(inner);
    return { group, unit: 0 };
  }

  inner.position.sub(center);
  group.add(inner);
  group.scale.setScalar(unitScale);
  if (!Number.isFinite(group.scale.x)) {
    group.scale.setScalar(1);
    return { group, unit: 0 };
  }
  return { group, unit: radius };
}