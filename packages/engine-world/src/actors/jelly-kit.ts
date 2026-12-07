import {
  BackSide,
  type BufferGeometry,
  CapsuleGeometry,
  DataTexture,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
  SphereGeometry,
} from 'three';

import type { ActorColor } from '@long18/engine-world/actors/actor-types';
import { inkShell } from '@long18/engine-world/actors/ink-shell';
import { SCENE_COLOURS } from '@long18/styles/scene-palette';

/** Body proportions in actor heights (1 = `ACTOR_HEIGHT_PX`): big round body, small head, stubby limbs. */
export const JELLY = {
  hip: 0.15,
  body: { r: 0.27, len: 0.1 },
  head: { r: 0.17, neck: 0.62, lift: 0.08 },
  arm: { r: 0.06, len: 0.14, shoulder: 0.5, z: 0.32, splay: 0.25 },
  leg: { r: 0.075, len: 0.06, z: 0.12 },
  eye: 0.028,
  outline: 0.035,
} as const;

const COLORS: Record<ActorColor, string> = { yellow: SCENE_COLOURS.inkJellyYellow, blue: SCENE_COLOURS.inkJellyBlue, red: SCENE_COLOURS.inkJellyRed };
const INK = SCENE_COLOURS.inkBlack;

/** Ink drawn as if `pull` actor heights nearer the camera (screen size unchanged), so an arm in front of the body keeps its line. */
function pulledInk(pull: number): MeshBasicMaterial {
  const m = new MeshBasicMaterial({ color: INK, side: BackSide });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      vec4 pulled = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + ${pull.toFixed(4)} * length(modelMatrix[0].xyz), 1.0);
      gl_Position.z = pulled.z / pulled.w * gl_Position.w;`,
    );
  };
  return m;
}

/** Geometries, materials and the toon ramp shared by every jelly person in one layer. */
export function createJellyKit(outline: boolean) {
  const ramp = new DataTexture(new Uint8Array([90, 175, 255]), 3, 1, RedFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const toon = (color: string) => new MeshToonMaterial({ color, gradientMap: ramp });
  const body = new CapsuleGeometry(JELLY.body.r, JELLY.body.len, 8, 20);
  const head = new SphereGeometry(JELLY.head.r, 20, 14);
  const arm = new CapsuleGeometry(JELLY.arm.r, JELLY.arm.len, 4, 10);
  const leg = new CapsuleGeometry(JELLY.leg.r, JELLY.leg.len, 4, 10);
  const hull = outline
    ? new Map<BufferGeometry, BufferGeometry>([body, head, arm, leg].map((g) => [g, inkShell(g, JELLY.outline)]))
    : null;
  const kit = {
    body,
    head,
    arm,
    leg,
    /** Outline shell per part geometry; null when outlines are off. */
    hull,
    eye: new SphereGeometry(JELLY.eye, 8, 6),
    colors: { yellow: toon(COLORS.yellow), blue: toon(COLORS.blue), red: toon(COLORS.red) },
    eyeMaterial: new MeshBasicMaterial({ color: INK }),
    outline: outline ? new MeshBasicMaterial({ color: INK, side: BackSide }) : null,
    armOutline: outline ? pulledInk(0.05) : null,
    dispose() {
      for (const g of [kit.body, kit.head, kit.arm, kit.leg, kit.eye]) g.dispose();
      kit.hull?.forEach((g) => g.dispose());
      for (const m of Object.values(kit.colors)) m.dispose();
      kit.eyeMaterial.dispose();
      kit.outline?.dispose();
      kit.armOutline?.dispose();
      ramp.dispose();
    },
  };
  return kit;
}

export type JellyKit = ReturnType<typeof createJellyKit>;
