import { CanvasTexture, SRGBColorSpace } from 'three';
import { DISPLAY_FAMILY } from '../../display-font';

const PAPER = '#f4f3ef';
const INK = '#14140f';
const ACCENT = '#f2c31a';
const W = 192;
const H = 136;
const SCALE = 2;
const FONT = `${DISPLAY_FAMILY}, Nunito, system-ui, sans-serif`;

export type BubbleFace = { kind: 'gamepad' | 'coin' | 'bang' | 'what' | 'typing' } | { kind: 'word'; text: string };

const body = (ctx: CanvasRenderingContext2D) => {
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.fillStyle = PAPER;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.roundRect(8, 8, W - 16, 92, 26);
  ctx.moveTo(W / 2 - 14, 98);
  ctx.lineTo(W / 2, H - 6);
  ctx.lineTo(W / 2 + 14, 98);
  ctx.fill();
  ctx.stroke();
  // Cover the seam where the tail meets the body.
  ctx.fillRect(W / 2 - 12, 96, 24, 7);
};

const glyph = (ctx: CanvasRenderingContext2D, text: string, size: number) => {
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let px = size;
  ctx.font = `800 ${px}px ${FONT}`;
  while (ctx.measureText(text).width > W - 44 && px > 16) {
    px -= 2;
    ctx.font = `800 ${px}px ${FONT}`;
  }
  ctx.fillText(text, W / 2, 56);
};

const gamepad = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = ACCENT;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(40, 32, 112, 48, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fillRect(60, 49, 22, 7);
  ctx.fillRect(67.5, 41.5, 7, 22);
  for (const [x, y] of [[118, 47], [132, 59]] as const) {
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
};

const coin = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = ACCENT;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(W / 2, 54, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  glyph(ctx, 'L', 48);
};

const typing = (ctx: CanvasRenderingContext2D) => {
  ctx.fillStyle = INK;
  for (const x of [-26, 0, 26]) {
    ctx.beginPath();
    ctx.arc(W / 2 + x, 56, 9, 0, Math.PI * 2);
    ctx.fill();
  }
};

/** Draws one bubble (paper fill, ink outline, tail down) onto `canvas`, `SCALE` times the logical size. */
export function paintBubble(canvas: HTMLCanvasElement, face: BubbleFace): void {
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.clearRect(0, 0, W, H);
  body(ctx);
  if (face.kind === 'gamepad') gamepad(ctx);
  else if (face.kind === 'coin') coin(ctx);
  else if (face.kind === 'bang') glyph(ctx, '!', 78);
  else if (face.kind === 'typing') typing(ctx);
  else if (face.kind === 'what') glyph(ctx, '?', 78);
  else if (face.kind === 'word') glyph(ctx, face.text, 42);
}

/** Aspect of the bubble canvas, tail included. */
export const BUBBLE_ASPECT = W / H;

export const makeBubbleTexture = (face: BubbleFace): CanvasTexture => {
  const canvas = document.createElement('canvas');
  paintBubble(canvas, face);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
};
