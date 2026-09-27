import { Color, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import type { SceneTone } from '../../core/engine/snapshot';
import type { StagePalette } from '../../stages/stage-context';

import { getShadowBlobTexture } from './shadow-blob-texture';

export type ContactShadow = {
  mesh: Mesh;
  dispose: () => void;
};

/** Soft ink blob under a subject; used on every quality tier. */
export function createContactShadow(
  size: number,
  palette: StagePalette,
  tone: SceneTone = 'dark',
): ContactShadow {
  const map = getShadowBlobTexture();
  const material = new MeshBasicMaterial({
    map,
    color: new Color(palette.ink),
    transparent: true,
    depthWrite: false,
    opacity: tone === 'light' ? 0.5 : 0.8,
  });
  const geometry = new PlaneGeometry(size, size);
  const mesh = new Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  return {
    mesh,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}