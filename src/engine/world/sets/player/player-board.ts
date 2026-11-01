import {
  BoxGeometry,
  DataTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
} from 'three';

import { boardTexture, FACE_H, FACE_W, paintBoardFace, TRACK_W, TRACK_Y, type BoardText } from './player-board-face';

const PAPER = '#f4f3ef';
const INK = '#14140f';
const ACCENT = '#f2c31a';
const FACE = { w: 1.15, h: 1.75 };
const BAR_W = (TRACK_W / FACE_W) * FACE.w;
/** Face-local y of the XP track centre (canvas y grows downward). */
const BAR_Y = ((FACE_H / 2 - TRACK_Y) / FACE_H) * FACE.h;

type Board = {
  root: Group;
  /** XP fill 0..1, grows from the track's left end. */
  fill(v: number): void;
  paint(text: BoardText, force?: boolean): void;
  dispose(): void;
};

/** Standing ink-framed profile board: canvas face plus a 3D XP bar over the track. */
export function buildPlayerBoard(text: BoardText): Board {
  const ramp = new DataTexture(new Uint8Array([90, 175, 255]), 3, 1, RedFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const frame = new BoxGeometry(1.35, 2.05, 0.1);
  const faceGeo = new BoxGeometry(FACE.w, FACE.h, 0.04);
  const barGeo = new BoxGeometry(BAR_W, 0.07, 0.05);
  const ink = new MeshBasicMaterial({ color: INK });
  const paper = new MeshToonMaterial({ color: PAPER, gradientMap: ramp });
  const accent = new MeshToonMaterial({ color: ACCENT, gradientMap: ramp });
  const canvas = document.createElement('canvas');
  canvas.width = FACE_W;
  canvas.height = FACE_H;
  const faceTex = boardTexture(canvas);
  const faceM = new MeshToonMaterial({ map: faceTex, gradientMap: ramp });
  const shell = new Mesh(frame, paper);
  const rim = new Mesh(frame, ink);
  rim.scale.set(1.04, 1.04, 1.2);
  const face = new Mesh(faceGeo, faceM);
  face.position.z = 0.08;
  const bar = new Mesh(barGeo, accent);
  bar.position.set(0, BAR_Y, 0.11);
  const root = new Group();
  root.name = 'profile-board';
  root.add(shell, rim, face, bar);
  let key = '';
  const paint = (next: BoardText, force = false) => {
    const k = JSON.stringify(next);
    if (k === key && !force) return;
    key = k;
    paintBoardFace(canvas, next);
    faceTex.needsUpdate = true;
  };
  paint(text);
  const fill = (v: number) => {
    const s = Math.max(0.02, Math.min(1, v));
    bar.scale.x = s;
    bar.position.x = -BAR_W / 2 + (BAR_W * s) / 2;
  };
  fill(0);
  return {
    root,
    fill,
    paint,
    dispose() {
      frame.dispose();
      faceGeo.dispose();
      barGeo.dispose();
      ink.dispose();
      paper.dispose();
      accent.dispose();
      faceM.dispose();
      faceTex.dispose();
      ramp.dispose();
    },
  };
}
