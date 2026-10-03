import { DataTexture, SRGBColorSpace, type Texture } from 'three';

import type { StagePalette } from '../stage-context';

const SHEET_W = 128;
const SHEET_H = 168;

function hexRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function setPixel(data: Uint8Array, x: number, y: number, rgb: [number, number, number], a = 255): void {
  if (x < 0 || y < 0 || x >= SHEET_W || y >= SHEET_H) return;
  const i = (y * SHEET_W + x) * 4;
  data[i] = rgb[0];
  data[i + 1] = rgb[1];
  data[i + 2] = rgb[2];
  data[i + 3] = a;
}

/** Paper sheet with accent band and monospace-like bars (no canvas / GPU upload queue). */
export function buildStackSheetTexture(
  lines: readonly string[],
  palette: StagePalette,
  seed: number,
): Texture {
  const data = new Uint8Array(SHEET_W * SHEET_H * 4);
  const paper = hexRgb(palette.paper);
  const ink = hexRgb(palette.ink);
  const accent = hexRgb(palette.accent);

  for (let y = 0; y < SHEET_H; y += 1) {
    for (let x = 0; x < SHEET_W; x += 1) {
      setPixel(data, x, y, paper);
    }
  }
  for (let y = 0; y < 10; y += 1) {
    for (let x = 0; x < SHEET_W; x += 1) {
      setPixel(data, x, y, accent);
    }
  }

  lines.slice(0, 6).forEach((line, row) => {
    const y0 = 22 + row * 14;
    const w = Math.min(SHEET_W - 16, 8 + line.length * 5);
    for (let y = y0; y < y0 + 10; y += 1) {
      for (let x = 12; x < 12 + w; x += 1) {
        setPixel(data, x, y, ink);
      }
    }
  });

  for (let i = 0; i < 6; i += 1) {
    const barW = 28 + ((i * 37 + seed * 19) % 52);
    const y = 102 + i * 10;
    for (let x = 12; x < 12 + barW; x += 1) {
      for (let dy = 0; dy < 5; dy += 1) {
        setPixel(data, x, y + dy, ink, 48);
      }
    }
  }

  const texture = new DataTexture(data, SHEET_W, SHEET_H);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}