import {
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  PlaneGeometry,
} from 'three';

import type { JellyKit } from '../../actors/jelly-kit';
import { roadPoint, roadTangent } from './timeline-road-curve';

const PAPER = '#f4f3ef';
const INK = '#14140f';
/** Signs stand on the road's left side, just off the road edge so it stays in view on narrow screens so the runner never passes through one. */
const SIDE = -2.4;

const yearTexture = (year: number): CanvasTexture => {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, w - 22, h - 22);
    ctx.fillStyle = INK;
    ctx.font = '900 150px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(year), w / 2, h / 2);
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = 'srgb';
  tex.needsUpdate = true;
  return tex;
};

/** One post + ink-framed board per year; built once at `signMark(i, n)`. */
export function buildSignMesh(
  kit: JellyKit,
  year: number,
  mark: number,
): { group: Group; dispose(): void } {
  const ramp = (kit.colors.yellow as MeshToonMaterial).gradientMap;
  const ink = new MeshBasicMaterial({ color: INK });
  const paper = new MeshToonMaterial({ color: PAPER, gradientMap: ramp });
  const tex = yearTexture(year);
  const boardMat = new MeshToonMaterial({ map: tex, color: 0xffffff, gradientMap: ramp });
  const pt = roadPoint(mark);
  const { dx, dz } = roadTangent(mark);
  const yaw = Math.atan2(dx, dz);
  const group = new Group();
  group.position.set(pt.x - dz * SIDE, pt.y, pt.z + dx * SIDE);
  group.rotation.y = yaw + Math.PI;
  const post = new Mesh(new PlaneGeometry(0.16, 2.2), ink);
  post.position.set(0, 1.1, 0);
  const board = new Mesh(new PlaneGeometry(2.3, 1.15), boardMat);
  board.position.set(0, 2.6, 0.02);
  const frame = new Mesh(new PlaneGeometry(2.5, 1.35), paper);
  frame.position.set(0, 2.6, 0);
  group.add(post, frame, board);
  for (const m of [post, board, frame]) {
    m.castShadow = true;
  }
  return {
    group,
    dispose() {
      post.geometry.dispose();
      board.geometry.dispose();
      frame.geometry.dispose();
      ink.dispose();
      paper.dispose();
      boardMat.dispose();
      tex.dispose();
    },
  };
}