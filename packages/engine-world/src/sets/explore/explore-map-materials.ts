import { BackSide, DataTexture, MeshBasicMaterial, MeshToonMaterial, NearestFilter, RedFormat } from 'three';

import { INK, PAPER, ROAD, WHITE } from './explore-palette';

export type ExploreMaterials = {
  paper: MeshToonMaterial;
  ink: MeshBasicMaterial;
  outline: MeshBasicMaterial | null;
  road: MeshToonMaterial;
  /** White toon material for instanced props: colour comes from each instance. */
  tint: MeshToonMaterial;
  /** Toon material that reads each vertex's colour (merged building bodies). */
  body: MeshToonMaterial;
  /** Shared toon material for one flat colour. */
  toon(color: number | string): MeshToonMaterial;
  /** Shared unlit material for one flat colour (pin boards read the same under any light). */
  flat(color: number | string): MeshBasicMaterial;
  dispose(): void;
};

export function createExploreMaterials(outline: boolean): ExploreMaterials {
  const ramp = new DataTexture(new Uint8Array([110, 190, 255]), 3, 1, RedFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const made = new Map<number | string, MeshToonMaterial>();
  const toon = (color: number | string) => {
    let m = made.get(color);
    if (!m) {
      m = new MeshToonMaterial({ color, gradientMap: ramp, fog: false });
      made.set(color, m);
    }
    return m;
  };
  const unlit = new Map<number | string, MeshBasicMaterial>();
  const flat = (color: number | string) => {
    let m = unlit.get(color);
    if (!m) {
      m = new MeshBasicMaterial({ color, fog: false });
      unlit.set(color, m);
    }
    return m;
  };
  const paper = toon(PAPER);
  const road = toon(ROAD);
  const tint = toon(WHITE);
  const body = new MeshToonMaterial({ color: WHITE, vertexColors: true, gradientMap: ramp, fog: false });
  const ink = new MeshBasicMaterial({ color: INK, fog: false });
  const hull = outline ? new MeshBasicMaterial({ color: INK, side: BackSide, fog: false }) : null;
  return {
    paper,
    ink,
    outline: hull,
    road,
    tint,
    body,
    toon,
    flat,
    dispose() {
      for (const m of made.values()) m.dispose();
      for (const m of unlit.values()) m.dispose();
      ink.dispose();
      body.dispose();
      hull?.dispose();
      ramp.dispose();
    },
  };
}
