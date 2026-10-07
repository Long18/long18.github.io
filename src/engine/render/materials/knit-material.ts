import { Color, MeshPhysicalMaterial } from 'three';

import type { StagePalette } from '../../stages/stage-context';

import type { MaterialHandle } from './material-handle';

/** Yellow knitted sleeve from the prototype hand (scene.js palette). */
export function createKnitMaterial(palette: StagePalette): MaterialHandle<MeshPhysicalMaterial> {
  const material = new MeshPhysicalMaterial({
    color: new Color(palette.accent),
    roughness: 0.9,
    sheen: 1,
    sheenColor: new Color(palette.accentSoft),
    sheenRoughness: 0.4,
  });
  return {
    material,
    dispose: () => material.dispose(),
  };
}