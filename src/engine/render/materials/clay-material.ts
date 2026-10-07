import { Color, MeshPhysicalMaterial } from 'three';

import type { StagePalette } from '../../stages/stage-context';

import type { MaterialHandle } from './material-handle';

/** Soft paper-white clay from the prototype hand (scene.js palette). */
export function createClayMaterial(palette: StagePalette): MaterialHandle<MeshPhysicalMaterial> {
  const material = new MeshPhysicalMaterial({
    color: new Color(palette.paper),
    roughness: 0.55,
    clearcoat: 0.2,
    sheen: 0.7,
    sheenColor: new Color(palette.accentSoft),
    sheenRoughness: 0.6,
  });
  return {
    material,
    dispose: () => material.dispose(),
  };
}