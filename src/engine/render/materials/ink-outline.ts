import { BackSide, Color, Mesh, MeshBasicMaterial } from 'three';

import type { StagePalette } from '../../stages/stage-context';

export type InkOutline = {
  outline: Mesh;
  dispose: () => void;
};

/** Inverted-hull ink outline (rendering §5, G10). */
export function createInkOutline(mesh: Mesh, thickness: number, palette: StagePalette): InkOutline {
  const material = new MeshBasicMaterial({
    color: new Color(palette.ink),
    side: BackSide,
  });
  const outline = new Mesh(mesh.geometry, material);
  outline.renderOrder = mesh.renderOrder - 1;
  outline.scale.setScalar(1 + thickness);
  mesh.add(outline);
  return {
    outline,
    dispose: () => material.dispose(),
  };
}