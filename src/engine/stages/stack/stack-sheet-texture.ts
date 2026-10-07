import { CanvasTexture, LinearFilter, SRGBColorSpace, type Texture } from 'three';

import type { StagePalette } from '../stage-context';

const SHEET_W = 256;
const SHEET_H = 330;

type SheetCanvas = Pick<HTMLCanvasElement, 'width' | 'height'> & {
  getContext(type: '2d'): CanvasRenderingContext2D | null;
};

function paintSheet(
  ctx: CanvasRenderingContext2D,
  lines: readonly string[],
  palette: StagePalette,
  seed: number,
): void {
  ctx.fillStyle = palette.paper;
  ctx.fillRect(0, 0, SHEET_W, SHEET_H);
  ctx.fillStyle = palette.accent;
  ctx.fillRect(0, 0, SHEET_W, 18);
  ctx.fillStyle = palette.ink;
  ctx.textBaseline = 'middle';
  ctx.font = '600 14px ui-monospace, Menlo, monospace';
  lines.forEach((line, i) => {
    ctx.globalAlpha = 0.9;
    ctx.fillText(line, 16, 52 + i * 26);
  });
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 7; i += 1) {
    ctx.fillRect(16, 200 + i * 15, 40 + ((i * 53 + seed * 29) % 150), 6);
  }
  ctx.globalAlpha = 1;
}

/** Port stack sheets: paper, an accent band, and the snippet in monospace. */
export function buildStackSheetTexture(
  lines: readonly string[],
  palette: StagePalette,
  seed: number,
): Texture {
  const canvas: SheetCanvas =
    typeof document !== 'undefined'
      ? document.createElement('canvas')
      : { width: SHEET_W, height: SHEET_H, getContext: () => null };

  canvas.width = SHEET_W;
  canvas.height = SHEET_H;
  const ctx = canvas.getContext('2d');
  if (ctx) paintSheet(ctx, lines, palette, seed);

  const texture = new CanvasTexture(canvas as unknown as HTMLCanvasElement);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}
