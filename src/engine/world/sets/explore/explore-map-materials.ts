import {
  BackSide,
  DataTexture,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
} from 'three';

const INK = '#14140f';
const PAPER = '#f4f3ef';

export type ExploreMaterials = {
  paper: MeshToonMaterial;
  ink: MeshBasicMaterial;
  outline: MeshBasicMaterial | null;
  road: MeshToonMaterial;
  dispose(): void;
};

export function createExploreMaterials(outline: boolean): ExploreMaterials {
  const ramp = new DataTexture(new Uint8Array([110, 190, 255]), 3, 1, RedFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const paper = new MeshToonMaterial({ color: PAPER, gradientMap: ramp });
  const road = new MeshToonMaterial({ color: '#e8dfd0', gradientMap: ramp });
  const ink = new MeshBasicMaterial({ color: INK });
  const hull = outline ? new MeshBasicMaterial({ color: INK, side: BackSide }) : null;
  return {
    paper,
    ink,
    outline: hull,
    road,
    dispose() {
      paper.dispose();
      road.dispose();
      ink.dispose();
      hull?.dispose();
      ramp.dispose();
    },
  };
}
