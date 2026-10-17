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

const yearTexture = (year: number): CanvasTexture => {
  const w = 128;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = INK;
    ctx.font = 'bold 36px system-ui, sans-serif';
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
  group.position.set(pt.x, pt.y, pt.z);
  group.rotation.y = yaw;
  const post = new Mesh(new PlaneGeometry(0.08, 1.4), ink);
  post.position.set(0, 0.7, 0);
  const board = new Mesh(new PlaneGeometry(1.6, 0.8), boardMat);
  board.position.set(0, 1.55, 0.02);
  const frame = new Mesh(new PlaneGeometry(1.72, 0.92), paper);
  frame.position.set(0, 1.55, 0);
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