import {
  BackSide,
  CapsuleGeometry,
  DataTexture,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
  SphereGeometry,
} from 'three';

import type { ActorColor } from './actor-types';

/** Body proportions in actor heights (1 = `ACTOR_HEIGHT_PX`): big round body, small head, stubby limbs. */
export const JELLY = {
  hip: 0.15,
  body: { r: 0.27, len: 0.1 },
  head: { r: 0.17, neck: 0.62, lift: 0.08 },
  arm: { r: 0.06, len: 0.14, shoulder: 0.5, z: 0.3 },
  leg: { r: 0.075, len: 0.06, z: 0.12 },
  eye: 0.028,
  outline: 0.03,
} as const;

const COLORS: Record<ActorColor, string> = { yellow: '#f6cf6b', blue: '#6b8fae', red: '#c64a3a' };
const INK = '#14140f';

/** Geometries, materials and the toon ramp shared by every jelly person in one layer. */
export function createJellyKit(outline: boolean) {
  const ramp = new DataTexture(new Uint8Array([90, 175, 255]), 3, 1, RedFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const toon = (color: string) => new MeshToonMaterial({ color, gradientMap: ramp });
  const kit = {
    body: new CapsuleGeometry(JELLY.body.r, JELLY.body.len, 8, 20),
    head: new SphereGeometry(JELLY.head.r, 20, 14),
    arm: new CapsuleGeometry(JELLY.arm.r, JELLY.arm.len, 4, 10),
    leg: new CapsuleGeometry(JELLY.leg.r, JELLY.leg.len, 4, 10),
    eye: new SphereGeometry(JELLY.eye, 8, 6),
    colors: { yellow: toon(COLORS.yellow), blue: toon(COLORS.blue), red: toon(COLORS.red) },
    eyeMaterial: new MeshBasicMaterial({ color: INK }),
    outline: outline ? new MeshBasicMaterial({ color: INK, side: BackSide }) : null,
    dispose() {
      for (const g of [kit.body, kit.head, kit.arm, kit.leg, kit.eye]) g.dispose();
      for (const m of Object.values(kit.colors)) m.dispose();
      kit.eyeMaterial.dispose();
      kit.outline?.dispose();
      ramp.dispose();
    },
  };
  return kit;
}

export type JellyKit = ReturnType<typeof createJellyKit>;
