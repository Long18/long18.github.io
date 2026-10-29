import { BackSide, DataTexture, MeshBasicMaterial, MeshToonMaterial, NearestFilter, RedFormat } from 'three';

import { INK, PAPER } from './explore-palette';

export type ExploreMaterials = {
  paper: MeshToonMaterial;
  ink: MeshBasicMaterial;
  outline: MeshBasicMaterial | null;
  road: MeshToonMaterial;
  /** White toon material for instanced props: colour comes from each instance. */
  tint: MeshToonMaterial;
  /** Shared toon material for one flat colour. */
  toon(color: string): MeshToonMaterial;
  /** Shared unlit material for one flat colour (pin boards read the same under any light). */
  flat(color: string): MeshBasicMaterial;
  dispose(): void;
};

export function createExploreMaterials(outline: boolean): ExploreMaterials {
  const ramp = new DataTexture(new Uint8Array([110, 190, 255]), 3, 1, RedFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const made = new Map<string, MeshToonMaterial>();
  const toon = (color: string) => {
    let m = made.get(color);
    if (!m) {
      m = new MeshToonMaterial({ color, gradientMap: ramp, fog: false });
      made.set(color, m);
    }
    return m;
  };
  const unlit = new Map<string, MeshBasicMaterial>();
  const flat = (color: string) => {
    let m = unlit.get(color);
    if (!m) {
      m = new MeshBasicMaterial({ color, fog: false });
      unlit.set(color, m);
    }
    return m;
  };
  const paper = toon(PAPER);
  const road = toon('#efe6d3');
  const tint = toon('#ffffff');
  const ink = new MeshBasicMaterial({ color: INK, fog: false });
  const hull = outline ? new MeshBasicMaterial({ color: INK, side: BackSide, fog: false }) : null;
  return {
    paper,
    ink,
    outline: hull,
    road,
    tint,
    toon,
    flat,
    dispose() {
      for (const m of made.values()) m.dispose();
      for (const m of unlit.values()) m.dispose();
      ink.dispose();
      hull?.dispose();
      ramp.dispose();
    },
  };
}
