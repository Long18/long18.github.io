import { type BufferGeometry, Group, Mesh, type MeshToonMaterial } from 'three';

import { JELLY, type JellyKit } from '@long18/engine-world/actors/jelly-kit';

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
  const part = (geometry: BufferGeometry, y: number) => {
    const mesh = new Mesh(geometry, kit.colors.yellow);
    mesh.position.y = y;
    const shell = kit.hull?.get(geometry);
    const ink = geometry === kit.arm ? kit.armOutline : kit.outline;
    if (shell && ink) mesh.add(new Mesh(shell, ink));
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
  // Foot sits one outline above the floor so the ink shell is not sliced by the ground into spikes.
  const legHang = -(JELLY.hip + 0.02 - JELLY.outline - JELLY.leg.r - JELLY.leg.len / 2);

  const head = pivot(0, JELLY.head.neck, 0, part(kit.head, JELLY.head.lift));
  for (const [x, z] of [[0.06, 0.15], [0.13, 0.09]]) {
    const eye = new Mesh(kit.eye, kit.eyeMaterial);
    eye.position.set(x, JELLY.head.lift + 0.02, z);
    head.add(eye);
  }
  const armL = pivot(0, JELLY.arm.shoulder, -JELLY.arm.z, part(kit.arm, armHang));
  const armR = pivot(0, JELLY.arm.shoulder, JELLY.arm.z, part(kit.arm, armHang));
  // Arms splay away from the body so their ink shell is not swallowed by it; ZXY keeps the splay outward at any swing.
  armL.rotation.order = armR.rotation.order = 'ZXY';
  armL.rotation.x = JELLY.arm.splay;
  armR.rotation.x = -JELLY.arm.splay;
  const body = new Group();
  body.position.y = JELLY.hip;
  body.add(part(kit.body, JELLY.body.r + JELLY.body.len / 2), head, armL, armR);
  const legL = pivot(0, JELLY.hip + 0.02, -JELLY.leg.z, part(kit.leg, legHang));
  const legR = pivot(0, JELLY.hip + 0.02, JELLY.leg.z, part(kit.leg, legHang));
  const flip = new Group();
  flip.add(legL, legR, body);
  const prop = new Group();
  const root = new Group();
  root.name = 'actor';
  root.add(flip, prop);
  return { root, flip, body, head, armL, armR, legL, legR, prop, skin };
}
