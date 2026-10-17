import { type BufferGeometry, Group, Mesh, type MeshToonMaterial } from 'three';

import { JELLY, type JellyKit } from './jelly-kit';

export type JellyPerson = {
  root: Group;
  flip: Group;
  body: Group;
  head: Group;
  armL: Group;
  armR: Group;
  legL: Group;
  legR: Group;
  /** Holder for a prop; child of `root`, not mirrored by `facing`. */
  prop: Group;
  skin: Mesh<BufferGeometry, MeshToonMaterial>[];
};

/** Builds one person from the shared kit. Called only when the pool grows, never per frame. */
export function buildJellyPerson(kit: JellyKit): JellyPerson {
  const skin: JellyPerson['skin'] = [];
  const part = (geometry: BufferGeometry, r: number, y: number) => {
    const mesh = new Mesh(geometry, kit.colors.yellow);
    mesh.position.y = y;
    if (kit.outline) {
      const hull = new Mesh(geometry, kit.outline);
      hull.scale.setScalar(1 + JELLY.outline / r);
      mesh.add(hull);
    }
    skin.push(mesh);
    return mesh;
  };
  const pivot = (x: number, y: number, z: number, child: Mesh) => {
    const g = new Group();
    g.position.set(x, y, z);
    g.add(child);
    return g;
  };
  const armHang = -(JELLY.arm.r + JELLY.arm.len / 2);
  const legHang = -(JELLY.hip + 0.02 - JELLY.leg.r - JELLY.leg.len / 2);

  const head = pivot(0, JELLY.head.neck, 0, part(kit.head, JELLY.head.r, JELLY.head.lift));
  for (const [x, z] of [[0.06, 0.15], [0.13, 0.09]]) {
    const eye = new Mesh(kit.eye, kit.eyeMaterial);
    eye.position.set(x, JELLY.head.lift + 0.02, z);
    head.add(eye);
  }
  const armL = pivot(0, JELLY.arm.shoulder, -JELLY.arm.z, part(kit.arm, JELLY.arm.r, armHang));
  const armR = pivot(0, JELLY.arm.shoulder, JELLY.arm.z, part(kit.arm, JELLY.arm.r, armHang));
  const body = new Group();
  body.position.y = JELLY.hip;
  body.add(part(kit.body, JELLY.body.r, JELLY.body.r + JELLY.body.len / 2), head, armL, armR);
  const legL = pivot(0, JELLY.hip + 0.02, -JELLY.leg.z, part(kit.leg, JELLY.leg.r, legHang));
  const legR = pivot(0, JELLY.hip + 0.02, JELLY.leg.z, part(kit.leg, JELLY.leg.r, legHang));
  const flip = new Group();
  flip.add(legL, legR, body);
  const prop = new Group();
  const root = new Group();
  root.name = 'actor';
  root.add(flip, prop);
  return { root, flip, body, head, armL, armR, legL, legR, prop, skin };
}
