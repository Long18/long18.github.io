import { CanvasTexture } from 'three';

import type { StagePalette } from '../stage-context';
import type { SkillCoinFace } from './skill-icons';

const FACE_SIZE = 128;
const ICON_VIEW = 24;

function noopCtx(): CanvasRenderingContext2D {
  return {
    fillStyle: '',
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    save() {},
    restore() {},
    translate() {},
    scale() {},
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

function fillIconPath(
  ctx: CanvasRenderingContext2D,
  pathData: string,
  ink: string,
  size: number,
): void {
  if (typeof Path2D === 'undefined') return;
  const pad = 18;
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
  ctx.font = `bold ${text.length > 2 ? 40 : 48}px Nunito, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, size / 2, size / 2);
}

export function buildCoinFaceTexture(face: SkillCoinFace, palette: StagePalette): CanvasTexture {
  const ink = palette.ink;
  const canvas =
    typeof document !== 'undefined' ? document.createElement('canvas') : testCanvas();

  canvas.width = FACE_SIZE;
  canvas.height = FACE_SIZE;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    if (face.kind === 'icon') fillIconPath(ctx, face.path, ink, FACE_SIZE);
    else fillLetters(ctx, face.text, ink, FACE_SIZE);
  }

  const texture = new CanvasTexture(canvas as unknown as HTMLCanvasElement);
  texture.needsUpdate = true;
  return texture;
}