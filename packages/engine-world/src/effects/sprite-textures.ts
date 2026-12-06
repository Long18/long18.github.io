import { CanvasTexture, SRGBColorSpace } from 'three';

import { SCENE_COLOURS, hexToCss } from '@long18/styles/scene-palette';

const INK = hexToCss(SCENE_COLOURS.inkBlack);
const WHITE = hexToCss(SCENE_COLOURS.inkWhite);

const draw = (size: number, paint: (ctx: CanvasRenderingContext2D, s: number) => void): CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  paint(canvas.getContext('2d')!, size);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
};

/** Paper-white puff with an ink outline; vertex colour tints the fill. */
export const puffTexture = () =>
  draw(64, (ctx, s) => {
    ctx.fillStyle = WHITE;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

/** Four-point star for coin glints. */
export const starTexture = () =>
  draw(64, (ctx, s) => {
    const c = s / 2;
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const r = i % 2 === 0 ? s * 0.48 : s * 0.12;
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](c + Math.cos(a) * r, c + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  });

/** Small ink-edged confetti chip. */
export const chipTexture = () =>
  draw(32, (ctx, s) => {
    ctx.fillStyle = WHITE;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(s * 0.18, s * 0.28, s * 0.64, s * 0.44, 4);
    ctx.fill();
    ctx.stroke();
  });
