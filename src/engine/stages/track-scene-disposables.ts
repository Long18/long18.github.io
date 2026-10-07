import type { Material, Mesh, Object3D, Texture } from 'three';

import type { StageContext } from './stage-context';

const MATERIAL_TEXTURE_KEYS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'aoMap',
  'alphaMap',
  'bumpMap',
  'displacementMap',
  'lightMap',
  'envMap',
] as const;

function trackMaterial(ctx: StageContext, mat: Material, seenTextures: Set<Texture>): void {
  ctx.tracker.track(mat as Material & { dispose: () => void });
  for (const key of MATERIAL_TEXTURE_KEYS) {
    const value = (mat as unknown as Record<string, unknown>)[key];
    if (!value || typeof (value as Texture).dispose !== 'function') continue;
    const tex = value as Texture;
    if (seenTextures.has(tex)) continue;
    seenTextures.add(tex);
    ctx.tracker.track(tex);
  }
}

/** Register every geometry, material and texture on a cloned GLTF for teardown. */
export function trackSceneDisposables(ctx: StageContext, root: Object3D): void {
  const seenTextures = new Set<Texture>();
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    if (mesh.geometry) ctx.tracker.track(mesh.geometry);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      if (mat) trackMaterial(ctx, mat as Material, seenTextures);
    }
  });
}