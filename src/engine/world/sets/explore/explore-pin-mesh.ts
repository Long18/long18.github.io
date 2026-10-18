import {
  CircleGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  type Texture,
} from 'three';

import type { ExploreMaterials } from './explore-map-materials';
import { uvToWorld } from './explore-map-uv';
import { textureForUrl } from './explore-texture-cache';

const POLE_H = 0.95;
const HEAD_R = 0.52;

export type ExplorePin = {
  root: Group;
  pick: Mesh;
  projectId: string;
  world: { x: number; z: number };
};

export function buildExplorePin(
  projectId: string,
  u: number,
  v: number,
  coverUrl: string | null,
  mats: ExploreMaterials,
  onTexture?: () => void,
): ExplorePin {
  const { x, z } = uvToWorld(u, v);
  const root = new Group();
  root.position.set(x, 0, z);
  const pole = new Mesh(new CylinderGeometry(0.04, 0.05, POLE_H, 6), mats.paper);
  pole.position.y = POLE_H / 2;
  const head = new Mesh(new CircleGeometry(HEAD_R, 20), mats.paper);
  head.rotation.x = -Math.PI / 2;
  head.position.y = POLE_H + 0.02;
  const pick = new Mesh(new CylinderGeometry(HEAD_R * 1.2, HEAD_R * 1.2, POLE_H + 0.1, 8));
  pick.position.y = (POLE_H + 0.1) / 2;
  pick.visible = false;
  pick.userData.projectId = projectId;
  root.add(pole, head, pick);
  if (mats.outline) {
    for (const part of [pole, head]) {
      const hull = new Mesh(part.geometry, mats.outline);
      hull.position.copy(part.position);
      hull.rotation.copy(part.rotation);
      hull.scale.copy(part.scale).multiplyScalar(1.05);
      root.add(hull);
    }
  }
  if (coverUrl) {
    const apply = (tex: Texture) => {
      onTexture?.();
      const disc = new Mesh(
        new PlaneGeometry(HEAD_R * 1.7, HEAD_R * 1.7),
        new MeshBasicMaterial({ map: tex, toneMapped: false }),
      );
      disc.position.set(0, POLE_H + 0.06, 0.01);
      root.add(disc);
    };
    const cached = textureForUrl(coverUrl, apply);
    if (cached) apply(cached);
  }
  return { root, pick, projectId, world: { x, z } };
}