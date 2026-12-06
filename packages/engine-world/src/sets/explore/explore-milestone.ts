import { BoxGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';

import type { ExploreMaterials } from './explore-map-materials';
import { INK, PAPER } from './explore-palette';
import { hexToCss } from '@long18/styles/scene-palette';
import type { YearPost } from './explore-time-road-layout';
import { DISPLAY_FAMILY } from '@long18/engine-world';

const CSS_PAPER = hexToCss(PAPER);
const CSS_INK = hexToCss(INK);

export type ExploreMilestone = { root: Group; plate: Group; world: { x: number; z: number }; dispose(): void };

/** Plate size at scale 1, the height of its centre above the foot, and its on-screen widths (wide, narrow). */
export const PLATE_W = 1.5;
const PLATE_H = 0.75;
const POST_H = 0.55;
export const PLATE_UP = POST_H + PLATE_H / 2;
export const PLATE_PX_WIDE = 48;
export const PLATE_PX_NARROW = 32;

const shared = {
  frame: new BoxGeometry(PLATE_W + 0.12, PLATE_H + 0.12, 0.06),
  face: new PlaneGeometry(PLATE_W, PLATE_H),
  post: new BoxGeometry(0.1, POST_H + 0.1, 0.1).translate(0, (POST_H + 0.1) / 2, 0),
};

function yearTexture(year: string): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = CSS_PAPER;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = CSS_INK;
    ctx.font = `900 88px ${DISPLAY_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(year, 128, 68);
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** A post and an ink-framed year plate at the road edge where a year's first project begins. */
export function buildMilestone(post: YearPost, mats: ExploreMaterials): ExploreMilestone {
  const tex = yearTexture(post.year);
  const face = new MeshBasicMaterial({ map: tex, toneMapped: false });
  const root = new Group();
  root.position.set(post.x, 0, post.z);
  const plate = new Group();
  plate.position.y = PLATE_UP;
  const front = new Mesh(shared.face, face);
  front.position.z = 0.035;
  plate.add(new Mesh(shared.frame, mats.ink), front);
  root.add(new Mesh(shared.post, mats.ink), plate);
  return {
    root,
    plate,
    world: { x: post.x, z: post.z },
    dispose() {
      tex.dispose();
      face.dispose();
    },
  };
}

export function disposeMilestoneGeometry(): void {
  for (const g of Object.values(shared)) g.dispose();
}
