import { BoxGeometry, type BufferGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, type Texture } from 'three';

import { inkShell } from '@long18/engine-world/actors/ink-shell';
import { BUILDING_D, BUILDING_W, buildBuildingBody, type BuildingKind } from '@long18/engine-world/sets/explore/explore-building-geometry';
import type { ExploreMaterials } from '@long18/engine-world/sets/explore/explore-map-materials';
import { ACCENT_FALLBACK, FOAM, WHITE, YELLOW } from '@long18/engine-world/sets/explore/explore-palette';
import { BOARD_D, LEG_H, SIGN_H, SIGN_UP, SIGN_Z } from '@long18/engine-world/sets/explore/explore-pin-scale';
import { textureForUrl } from '@long18/engine-world/sets/explore/explore-texture-cache';
import type { RoadSpot } from '@long18/engine-world/sets/explore/explore-time-road-layout';

export type ExploreBuilding = {
  root: Group;
  /** Body and outline; the set scales it a little less than the sign. */
  body: Group;
  /** Tilted sign group; the set re-pitches it to face the camera. */
  sign: Group;
  /** The two sign legs; hidden with the sign. */
  legs: Group;
  /** Yellow halo, shown while the building's card is open. */
  halo: Group;
  pick: Mesh;
  projectId: string;
  world: { x: number; z: number };
  /** 0..1 open amount the set eases each frame. */
  open: number;
  /** Eased sign size factor from the narrow-screen declutter (1 = full board). */
  lod: number;
};

const FRAME = 0.16;
// Geometry is shared by every building; the set disposes it with the set.
const bodies = new Map<BuildingKind, { solid: BufferGeometry; hull: BufferGeometry }>();
const shared = {
  frame: new BoxGeometry(BOARD_D + FRAME, SIGN_H + FRAME, 0.08),
  trim: new BoxGeometry(BOARD_D + FRAME, 0.14, 0.1),
  photo: new PlaneGeometry(BOARD_D, SIGN_H),
  leg: new BoxGeometry(0.09, LEG_H + 0.1, 0.09).translate(0, (LEG_H + 0.1) / 2, 0),
  haloInk: new PlaneGeometry(BOARD_D + 0.75, SIGN_H + 0.75),
  haloYellow: new PlaneGeometry(BOARD_D + 0.6, SIGN_H + 0.6),
  pick: new BoxGeometry(BUILDING_W + 1.2, 3.8, BUILDING_D + SIGN_Z + 0.9).translate(0, 1.9, (SIGN_Z + 0.2) / 2),
};

function bodyGeometry(kind: BuildingKind) {
  let b = bodies.get(kind);
  if (!b) {
    const solid = buildBuildingBody(kind);
    b = { solid, hull: inkShell(solid, 0.08) };
    bodies.set(kind, b);
  }
  return b;
}

/** Cover cropped to fill the sign (centre crop to its 4:3) and kept in its own colours. */
function cropToCover(tex: Texture) {
  const img = tex.image as { width?: number; height?: number } | undefined;
  const a = (img?.width ?? 1) / Math.max(1, img?.height ?? 1);
  const want = BOARD_D / SIGN_H;
  tex.colorSpace = SRGBColorSpace;
  if (a > want) {
    tex.repeat.set(want / a, 1);
    tex.offset.set((1 - want / a) / 2, 0);
  } else {
    tex.repeat.set(1, a / want);
    tex.offset.set(0, (1 - a / want) / 2);
  }
}

/** One toy shop on the island: a body by category, an ink-framed signboard with the cover in front, a halo and a pick box. */
export function buildExploreBuilding(
  spot: RoadSpot,
  kind: BuildingKind,
  coverUrl: string | null,
  accent: string | null,
  mats: ExploreMaterials,
  onTexture?: () => void,
): ExploreBuilding {
  const root = new Group();
  root.position.set(spot.x, 0, spot.z);
  const body = new Group();
  body.rotation.y = spot.facing;
  const geo = bodyGeometry(kind);
  body.add(new Mesh(geo.solid, mats.body));
  if (mats.outline) body.add(new Mesh(geo.hull, mats.outline));
  const legs = new Group();
  for (const x of [-0.6, 0.6]) {
    const leg = new Mesh(shared.leg, mats.ink);
    leg.position.set(x, 0, SIGN_Z);
    legs.add(leg);
  }
  const sign = new Group();
  sign.position.set(0, SIGN_UP, SIGN_Z);
  const halo = new Group();
  halo.visible = false;
  halo.add(new Mesh(shared.haloInk, mats.ink), new Mesh(shared.haloYellow, mats.flat(YELLOW)));
  halo.children[1]!.position.z = 0.004;
  halo.position.z = -0.06;
  const photoMat = new MeshBasicMaterial({ color: FOAM, toneMapped: false });
  const photo = new Mesh(shared.photo, photoMat);
  photo.position.z = 0.045;
  const trim = new Mesh(shared.trim, mats.flat(accent ?? ACCENT_FALLBACK));
  trim.position.set(0, (SIGN_H + FRAME) / 2 + 0.05, 0.01);
  sign.add(halo, new Mesh(shared.frame, mats.ink), photo, trim);
  const pick = new Mesh(shared.pick);
  pick.visible = false;
  pick.userData.projectId = spot.id;
  root.add(body, legs, sign, pick);
  if (coverUrl) {
    const apply = (tex: Texture) => {
      onTexture?.();
      cropToCover(tex);
      photoMat.map = tex;
      photoMat.color.set(WHITE);
      photoMat.needsUpdate = true;
    };
    const cached = textureForUrl(coverUrl, apply);
    if (cached) apply(cached);
  }
  return { root, body, sign, legs, halo, pick, projectId: spot.id, world: { x: spot.x, z: spot.z }, open: 0, lod: 1 };
}

/** Releases the geometry every building shares; call once when the set goes. */
export function disposeBuildingGeometry(): void {
  for (const g of Object.values(shared)) g.dispose();
  for (const b of bodies.values()) {
    b.solid.dispose();
    b.hull.dispose();
  }
  bodies.clear();
}
