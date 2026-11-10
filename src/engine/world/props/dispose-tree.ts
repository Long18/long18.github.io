import type { BufferGeometry, Material, Mesh, Object3D } from 'three';

/** Frees the geometry and materials of every mesh under `root` (textures a material holds are freed by the owner that loaded them). */
export function disposeTree(root: Object3D): void {
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    (mesh.geometry as BufferGeometry).dispose();
    const mats = mesh.material as Material | Material[];
    for (const m of Array.isArray(mats) ? mats : [mats]) m.dispose();
  });
}
