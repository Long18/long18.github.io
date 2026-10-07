import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';

import type { StagePalette } from '../stage-context';
import type { SkillCoinFace } from './skill-icons';

// 2x Port's 256 px face so the mark stays crisp when a hot coin scales up on high-DPR screens.
const FACE_SIZE = 512;
const ICON_VIEW = 24;

function noopCtx(): CanvasRenderingContext2D {
  return {
    fillStyle: '',
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    lineWidth: 0,
    globalAlpha: 1,
    save() {},
    restore() {},
    translate() {},
    scale() {},
    clearRect() {},
    beginPath() {},
    arc() {},
    stroke() {},
    fill() {},
    fillText() {},
  } as unknown as CanvasRenderingContext2D;
}

type FaceCanvas = Pick<HTMLCanvasElement, 'width' | 'height'> & {
  getContext(type: '2d'): CanvasRenderingContext2D | null;
};

function testCanvas(): FaceCanvas {
  return {
    width: FACE_SIZE,
    height: FACE_SIZE,
    getContext: () => noopCtx(),
  };
}

function paintCoinBase(
  ctx: CanvasRenderingContext2D,
  size: number,
  paper: string,
  accent: string,
): void {
  const center = size / 2;
  const radius = size / 2;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.round(size * 0.04);
  ctx.beginPath();
  ctx.arc(center, center, radius * 0.88, 0, Math.PI * 2);
  ctx.stroke();
}

function fillIconPath(
  ctx: CanvasRenderingContext2D,
  pathData: string,
  ink: string,
  size: number,
): void {
  if (typeof Path2D === 'undefined') return;
  // Port `coinRing` draws the icon at 120 of 256 px, well inside the accent ring.
  const pad = size * (68 / 256);
  const scale = (size - pad * 2) / ICON_VIEW;
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale(scale, scale);
  ctx.translate(-ICON_VIEW / 2, -ICON_VIEW / 2);
  ctx.fillStyle = ink;
  ctx.fill(new Path2D(pathData));
  ctx.restore();
}

function fillLetters(ctx: CanvasRenderingContext2D, text: string, ink: string, size: number): void {
  ctx.fillStyle = ink;
  const px = Math.round((size * 104) / 256);
  ctx.font = `800 ${px}px Nunito, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, size / 2, size * 0.53);
}

export function buildCoinFaceTexture(face: SkillCoinFace, palette: StagePalette): CanvasTexture {
  const ink = palette.ink;
  const canvas =
    typeof document !== 'undefined' ? document.createElement('canvas') : testCanvas();

  canvas.width = FACE_SIZE;
  canvas.height = FACE_SIZE;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    paintCoinBase(ctx, FACE_SIZE, palette.paper, palette.accent);
    if (face.kind === 'icon') fillIconPath(ctx, face.path, ink, FACE_SIZE);
    else fillLetters(ctx, face.text, ink, FACE_SIZE);
  }

  const texture = new CanvasTexture(canvas as unknown as HTMLCanvasElement);
  texture.colorSpace = SRGBColorSpace;
  texture.center.set(0.5, 0.5);
  texture.rotation = Math.PI / 2;
  // Orbiting coins are often seen at a slant; three clamps this to the device maximum.
  texture.anisotropy = 16;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}