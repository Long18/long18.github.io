import {
  CircleGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  SRGBColorSpace,
  type Texture,
} from 'three';

import type { ExploreMaterials } from './explore-map-materials';
import { ACCENT_FALLBACK, YELLOW } from './explore-palette';
import { BOARD_D, POLE_H } from './explore-pin-scale';
import { EXPLORE_TILT as TILT, uvToWorld } from './explore-map-uv';
import { textureForUrl } from './explore-texture-cache';

const R = BOARD_D / 2;

export type ExplorePin = {
  root: Group;
  pick: Mesh;
  projectId: string;
  world: { x: number; z: number };
  /** Tilted board group; the set re-pitches it to face the camera. */
  board: Group;
  /** Yellow halo group, shown while the pin's card is open. */
  halo: Group;
  /** 0..1 open amount the set eases each frame. */
  open: number;
};

// Geometry is shared by every pin; the set owns and disposes it with the pins group.
const shared = {
  post: new CylinderGeometry(0.035, 0.035, POLE_H, 6).translate(0, POLE_H / 2, 0),
  foot: new CircleGeometry(0.17, 12).rotateX(-Math.PI / 2),
  pick: new CylinderGeometry(R * 1.6, R * 1.6, POLE_H + R * 2, 8).translate(0, (POLE_H + R * 2) / 2, 0),
};
const discs = new Map<number, CircleGeometry>();
const disc = (r: number) => {
  let g = discs.get(r);
  if (!g) {
    g = new CircleGeometry(r, 28);
    discs.set(r, g);
  }
  return g;
};

/** Cover cropped to fill the round board (centre crop) and kept in its own colours. */
function cropToCover(tex: Texture) {
  const img = tex.image as { width?: number; height?: number } | undefined;
  const a = (img?.width ?? 1) / Math.max(1, img?.height ?? 1);
  tex.colorSpace = SRGBColorSpace;
  if (a > 1) {
    tex.repeat.set(1 / a, 1);
    tex.offset.set((1 - 1 / a) / 2, 0);
  } else {
    tex.repeat.set(1, a);
    tex.offset.set(0, (1 - a) / 2);
  }
}

export function buildExplorePin(
  projectId: string,
  u: number,
  v: number,
  coverUrl: string | null,
  accent: string | null,
  mats: ExploreMaterials,
  onTexture?: () => void,
): ExplorePin {
  const { x, z } = uvToWorld(u, v);
  const root = new Group();
  root.position.set(x, 0, z);
  root.add(new Mesh(shared.foot, mats.ink), new Mesh(shared.post, mats.ink));
  root.children[0]!.position.y = 0.03;
  // Board: ink rim, category-colour ring, cover photo; tilted to face the camera.
  const board = new Group();
  board.position.y = POLE_H + R * 0.9;
  board.rotation.x = -TILT;
  const halo = new Group();
  halo.visible = false;
  halo.add(new Mesh(disc(R * 1.42), mats.ink), new Mesh(disc(R * 1.3), mats.flat(YELLOW)));
  halo.children[1]!.position.z = 0.004;
  halo.position.z = -0.01;
  const rim = new Mesh(disc(R), mats.ink);
  const ring = new Mesh(disc(R * 0.9), mats.flat(accent ?? ACCENT_FALLBACK));
  ring.position.z = 0.004;
  const photoMat = new MeshBasicMaterial({ color: '#fbfaf6', toneMapped: false });
  const photo = new Mesh(disc(R * 0.72), photoMat);
  photo.position.z = 0.008;
  board.add(halo, rim, ring, photo);
  root.add(board);
  const pick = new Mesh(shared.pick);
  pick.visible = false;
  pick.userData.projectId = projectId;
  root.add(pick);
  if (coverUrl) {
    const apply = (tex: Texture) => {
      onTexture?.();
      cropToCover(tex);
      photoMat.map = tex;
      photoMat.color.set('#ffffff');
      photoMat.needsUpdate = true;
    };
    const cached = textureForUrl(coverUrl, apply);
    if (cached) apply(cached);
  }
  return { root, pick, projectId, world: { x, z }, board, halo, open: 0 };
}

/** Releases the geometry every pin shares; call once when the set goes. */
export function disposePinGeometry(): void {
  shared.post.dispose();
  shared.foot.dispose();
  shared.pick.dispose();
  for (const g of discs.values()) g.dispose();
  discs.clear();
}
