import {
  CanvasTexture,
  CylinderGeometry,
  Group,
  Mesh,
  MeshToonMaterial,
  SRGBColorSpace,
} from 'three';

import { resolveSkillCoinFace } from '@long18/stages/stack/skill-icons';
import { createJellyKit } from "@long18/engine-world/actors/jelly-kit";
import { JELLY } from "@long18/engine-world/actors/jelly-kit";
import { COIN_MESH } from '@long18/engine-world/props';
import { SCENE_COLOURS, hexToCss } from '@long18/styles/scene-palette';

const PAPER = hexToCss(SCENE_COLOURS.stackCoinPaper);
const INK = hexToCss(SCENE_COLOURS.stackCoinInk);

function markTexture(name: string): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d');
  if (g) {
    g.fillStyle = PAPER;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = INK;
    const face = resolveSkillCoinFace({ name, icon: name, mark: null });
    if (face.kind === 'icon') {
      g.translate(28, 28);
      g.scale(72 / 24, 72 / 24);
      g.fill(new Path2D(face.path));
    } else {
      g.font = '700 56px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(face.text, 64, 68);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** One thick ink-rimmed skill coin for the basin pile. */
export function buildStackCoin(name: string, outline: boolean) {
  const jelly = createJellyKit(outline);
  const ramp = jelly.colors.yellow.gradientMap;
  jelly.body.dispose();
  jelly.head.dispose();
  jelly.arm.dispose();
  jelly.leg.dispose();
  jelly.eye.dispose();
  jelly.hull?.forEach((g) => g.dispose());
  for (const m of Object.values(jelly.colors)) m.dispose();
  jelly.eyeMaterial.dispose();

  const root = new Group();
  const { radius, thickness, rimWidth } = COIN_MESH;
  const disc = new CylinderGeometry(radius, radius, thickness, 32, 1);
  const lip = Math.max(0.025, rimWidth * 0.42);
  const rim = new CylinderGeometry(radius + lip, radius + lip, thickness * 0.14, 32, 1);
  const paper = new MeshToonMaterial({ color: PAPER, gradientMap: ramp });
  const ink = new MeshToonMaterial({ color: INK, gradientMap: ramp });
  const face = new MeshToonMaterial({ color: PAPER, gradientMap: ramp, map: markTexture(name) });
  const body = new Mesh(disc, [ink, face, paper]);
  const edge = new Mesh(rim, ink);
  edge.position.y = thickness / 2 - 0.02;
  if (jelly.outline) {
    const hull = new Mesh(disc, jelly.outline);
    hull.scale.setScalar(1 + JELLY.outline * 3.5);
    body.add(hull);
  }
  root.add(body, edge);
  return {
    root,
    dispose() {
      disc.dispose();
      rim.dispose();
      paper.map?.dispose();
      paper.dispose();
      ink.dispose();
      jelly.outline?.dispose();
      jelly.armOutline?.dispose();
    },
  };
}