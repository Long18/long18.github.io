import { CanvasTexture, SRGBColorSpace } from 'three';

import { DISPLAY_FAMILY } from '../display-font';
import { wrapWords } from './zero-text-lines';

const SIZE = 128; // glyph size in canvas pixels
const LEAD = 1.05; // row height over glyph size
const PAD = 0.3; // room for the italic overhang and the reveal's blur, as a share of the glyph size
const WRAP = 18; // characters per row, so a line keeps about the shape of Zero's sprites
const FONT = `italic 300 ${SIZE}px ${DISPLAY_FAMILY}`;

/**
 * One stage line drawn once to a canvas in the display face (centred rows), after the face has loaded so the canvas never
 * changes size once uploaded. Resolves to the texture and its width over height.
 */
export async function drawStageLine(text: string, colour: string): Promise<{ texture: CanvasTexture; aspect: number }> {
  await document.fonts?.load(FONT, text).catch(() => undefined);
  const rows = wrapWords(text, WRAP);
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d');
  if (!g) throw new Error('2d canvas unavailable');
  g.font = FONT;
  const pad = SIZE * PAD;
  const width = Math.max(1, ...rows.map((r) => g.measureText(r).width));
  canvas.width = Math.ceil(width + pad * 2);
  canvas.height = Math.ceil(rows.length * SIZE * LEAD + pad * 2);
  g.font = FONT; // resizing resets the context
  g.fillStyle = colour;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  rows.forEach((r, i) => g.fillText(r, canvas.width / 2, pad + (i + 0.5) * SIZE * LEAD));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return { texture, aspect: canvas.width / canvas.height };
}
