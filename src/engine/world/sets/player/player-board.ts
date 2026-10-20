import {
  BoxGeometry,
  CanvasTexture,
  DataTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
  SRGBColorSpace,
} from 'three';

const PAPER = '#f4f3ef';
const INK = '#14140f';
const ACCENT = '#f2c31a';

type Board = {
  root: Group;
  bar: Mesh;
  drawYears(years: number, label: string): void;
  dispose(): void;
};

const drawFace = (label: string, years: number) => {
  const w = 640;
  const h = 800;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.fillStyle = INK;
  ctx.font = '800 76px Nunito, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(label.toUpperCase(), w / 2, 90);
  ctx.font = '800 380px "Baloo 2", system-ui, sans-serif';
  ctx.fillText(String(years), w / 2, 220);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
};

/** Standing ink-framed YRS board with a canvas face and a fill bar. */
export function buildPlayerBoard(label: string, years: number): Board {
  const ramp = new DataTexture(new Uint8Array([90, 175, 255]), 3, 1, RedFormat);
  ramp.minFilter = NearestFilter;
  ramp.magFilter = NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const frame = new BoxGeometry(1.35, 2.05, 0.1);
  const faceGeo = new BoxGeometry(1.15, 1.75, 0.04);
  const barGeo = new BoxGeometry(0.9, 0.14, 0.06);
  const ink = new MeshBasicMaterial({ color: INK });
  const paper = new MeshToonMaterial({ color: PAPER, gradientMap: ramp });
  const accent = new MeshToonMaterial({ color: ACCENT, gradientMap: ramp });
  let faceTex = drawFace(label, years);
  const faceM = new MeshToonMaterial({ map: faceTex, gradientMap: ramp });
  const shell = new Mesh(frame, paper);
  const rim = new Mesh(frame, ink);
  rim.scale.set(1.04, 1.04, 1.2);
  const face = new Mesh(faceGeo, faceM);
  face.position.z = 0.08;
  const bar = new Mesh(barGeo, accent);
  bar.position.set(0, -0.72, 0.1);
  bar.scale.x = 0.04;
  const root = new Group();
  root.name = 'yrs-board';
  root.add(shell, rim, face, bar);
  let painted = years;
  let paintedLabel = label;
  const drawYears = (next: number, nextLabel: string) => {
    if (next === painted && nextLabel === paintedLabel) return;
    painted = next;
    paintedLabel = nextLabel;
    faceM.map?.dispose();
    faceTex.dispose();
    faceTex = drawFace(nextLabel, next);
    faceM.map = faceTex;
    faceM.needsUpdate = true;
  };
  return {
    root,
    bar,
    drawYears,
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