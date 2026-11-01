import { CanvasTexture, SRGBColorSpace } from 'three';
import { DISPLAY_FAMILY } from '../../display-font';

const PAPER = '#f4f3ef';
const INK = '#14140f';
const MUTED = '#6b6a60';
/** Canvas is 2x the 512 css-px face so text stays sharp; its ratio matches the 1.15 x 1.75 face mesh. */
export const FACE_W = 1024;
export const FACE_H = 1560;
/** Canvas y of the XP track centre; the 3D bar sits over it. */
export const TRACK_Y = 935;
export const TRACK_W = 800;

export type BoardText = {
  name: string;
  role: string;
  base: string;
  years: number;
  shipped: number;
  skills: number;
  studio: string;
  labels: { class: string; base: string; level: string; xp: string; shipped: string; skills: string; studio: string };
};

const fit = (ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, px: number, maxW: number) => {
  let size = px;
  ctx.font = font(size);
  while (size > 24 && ctx.measureText(text).width > maxW) {
    size -= 4;
    ctx.font = font(size);
  }
};

/** Paints the profile card; every string comes from `text`. */
export function paintBoardFace(canvas: HTMLCanvasElement, text: BoardText): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const nunito = (px: number) => `800 ${px}px Nunito, system-ui, sans-serif`;
  const baloo = (px: number) => `800 ${px}px ${DISPLAY_FAMILY}`;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, FACE_W, FACE_H);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.strokeRect(16, 16, FACE_W - 32, FACE_H - 32);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  fit(ctx, text.name, baloo, 150, 860);
  ctx.fillText(text.name, FACE_W / 2, 80);
  const pair = (label: string, value: string, y: number) => {
    ctx.fillStyle = MUTED;
    ctx.font = nunito(40);
    ctx.fillText(label.toUpperCase(), FACE_W / 2, y);
    ctx.fillStyle = INK;
    fit(ctx, value, nunito, 64, 860);
    ctx.fillText(value, FACE_W / 2, y + 50);
  };
  pair(text.labels.class, text.role, 270);
  pair(text.labels.base, text.base, 420);
  ctx.fillRect(112, 570, TRACK_W, 8);
  fit(ctx, `${text.labels.level} ${text.years}`, baloo, 170, 860);
  ctx.fillText(`${text.labels.level} ${text.years}`, FACE_W / 2, 610);
  ctx.textAlign = 'left';
  ctx.font = nunito(40);
  ctx.fillStyle = MUTED;
  ctx.fillText(text.labels.xp.toUpperCase(), 112, 835);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.strokeRect(112 - 6, TRACK_Y - 40, TRACK_W + 12, 80);
  const rows: [string, string][] = [
    [text.labels.shipped, String(text.shipped)],
    [text.labels.skills, String(text.skills)],
    [text.labels.studio, text.studio],
  ];
  rows.forEach(([label, value], i) => {
    const y = 1100 + i * 140;
    ctx.fillStyle = INK;
    ctx.fillRect(112, y - 30, TRACK_W, 4);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = nunito(44);
    ctx.fillStyle = MUTED;
    ctx.fillText(label.toUpperCase(), 112, y + 40);
    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    fit(ctx, value, baloo, 76, 420);
    ctx.fillText(value, 112 + TRACK_W, y + 40);
  });
}

export function boardTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
