/** Canvas cell dissolve maths for media load reveals. No DOM. */

export const VARIANTS = ['radial', 'spiral', 'diamond', 'noisyRadial'] as const;
export type DissolveVariant = (typeof VARIANTS)[number];

export const DISSOLVE_MS = 900;
export const MAX_CONCURRENT_DISSOLVES = 6;
export const MAX_DPR = 1.5;

/** Stable 32-bit hash of a string. */
export function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pickVariant(seed: string): DissolveVariant {
  return VARIANTS[hashSeed(seed) % VARIANTS.length]!;
}

/** Cell size in CSS px: coarse under 80px, otherwise 6–10. */
export function cellSizePx(cssW: number, cssH: number): number {
  const min = Math.min(cssW, cssH);
  if (min < 80) return Math.max(4, Math.round(min / 6));
  if (min < 240) return 8;
  return 10;
}

export function easeOutCubic(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return 1 - (1 - x) ** 3;
}

/** Normalised distance in [0, ~1.5] from the cell centre; lower reveals first. */
export function cellDistance(
  variant: DissolveVariant,
  col: number,
  row: number,
  cols: number,
  rows: number,
  seed: number,
): number {
  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;
  const dx = (col - cx) / Math.max(cx, 1);
  const dy = (row - cy) / Math.max(cy, 1);
  const radial = Math.hypot(dx, dy);
  if (variant === 'radial') return radial;
  if (variant === 'diamond') return Math.abs(dx) + Math.abs(dy);
  if (variant === 'spiral') {
    const angle = Math.atan2(dy, dx);
    return radial + ((angle + Math.PI) / (Math.PI * 2)) * 0.35;
  }
  const n = ((seed ^ Math.imul(col + 1, 374761393) ^ Math.imul(row + 1, 668265263)) >>> 0) / 0xffffffff;
  return radial + (n - 0.5) * 0.4;
}

export type DissolvePalette = {
  paper: string;
  sunk: string;
  ink: string;
  accent: string;
};

/** Read paper/ink/accent tokens from an element as rgb() strings for canvas. */
export function readPalette(el: HTMLElement): DissolvePalette {
  const s = getComputedStyle(el);
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden';
  el.appendChild(probe);
  const tokenColour = (token: string) => {
    probe.style.color = s.getPropertyValue(token).trim();
    return getComputedStyle(probe).color;
  };
  const [paper, sunk, ink, accent] = ['--color-paper', '--color-paper-sunk', '--color-ink', '--color-accent'].map(tokenColour);
  const palette = { paper, sunk, ink, accent };
  probe.remove();
  return palette;
}

let activeDissolves = 0;
const dissolveWaiters: Array<() => void> = [];

/** Wait until a dissolve RAF slot is free (cap MAX_CONCURRENT_DISSOLVES). */
export function acquireDissolveSlot(): Promise<void> {
  if (activeDissolves < MAX_CONCURRENT_DISSOLVES) {
    activeDissolves += 1;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    dissolveWaiters.push(() => {
      activeDissolves += 1;
      resolve();
    });
  });
}

export function releaseDissolveSlot(): void {
  activeDissolves = Math.max(0, activeDissolves - 1);
  const next = dissolveWaiters.shift();
  if (next) next();
}

/** Test-only: reset the concurrency gate. */
export function resetDissolveSlots(): void {
  activeDissolves = 0;
  dissolveWaiters.length = 0;
}

export function paintWaiting(
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  cell: number,
  palette: DissolvePalette,
  seed: number,
  timeMs: number,
): void {
  const pulse = 0.55 + 0.35 * Math.sin(timeMs / 400);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const d = cellDistance('radial', col, row, cols, rows, seed);
      const n =
        ((seed ^ Math.imul(col + 17, 2246822519) ^ Math.imul(row + 31, 3266489917) ^ ((timeMs / 80) | 0)) >>> 0) /
        0xffffffff;
      const edge = Math.max(0, 1 - d);
      ctx.globalAlpha = 1;
      ctx.fillStyle =
        n > 0.62 - edge * pulse * 0.25 ? palette.accent : n > 0.35 ? palette.sunk : palette.ink;
      ctx.fillRect(col * cell, row * cell, cell, cell);
    }
  }
}

/**
 * Draw one dissolve frame. `progress` is 0..1 after easing.
 * When `source` is null, revealed cells use accent/paper mosaic (CORS fallback).
 */
export function paintDissolve(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource | null,
  cols: number,
  rows: number,
  cell: number,
  variant: DissolveVariant,
  seed: number,
  progress: number,
  palette: DissolvePalette,
): void {
  const threshold = progress * 1.45;
  ctx.fillStyle = palette.paper;
  ctx.fillRect(0, 0, cols * cell, rows * cell);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const d = cellDistance(variant, col, row, cols, rows, seed);
      if (d > threshold) {
        const n = ((seed ^ Math.imul(col + 3, 374761393) ^ Math.imul(row + 7, 668265263)) >>> 0) / 0xffffffff;
        ctx.fillStyle = n > 0.55 ? palette.accent : n > 0.28 ? palette.sunk : palette.ink;
        ctx.fillRect(col * cell, row * cell, cell, cell);
        continue;
      }
      if (source) {
        ctx.drawImage(source, col, row, 1, 1, col * cell, row * cell, cell, cell);
      } else {
        const n = ((seed ^ Math.imul(col + 9, 668265263) ^ Math.imul(row + 5, 374761393)) >>> 0) / 0xffffffff;
        ctx.fillStyle = n > 0.5 ? palette.paper : palette.sunk;
        ctx.fillRect(col * cell, row * cell, cell, cell);
      }
    }
  }
}

/** Build a cols×rows sampling canvas from an image or video frame. Null when the bitmap cannot be read (CORS). */
export function sampleSource(
  media: CanvasImageSource,
  cols: number,
  rows: number,
): HTMLCanvasElement | null {
  const sample = document.createElement('canvas');
  sample.width = cols;
  sample.height = rows;
  const sctx = sample.getContext('2d');
  if (!sctx) return null;
  try {
    sctx.imageSmoothingEnabled = true;
    sctx.drawImage(media, 0, 0, cols, rows);
    const px = sctx.getImageData(0, 0, 1, 1).data;
    if (px[3] === 0) return null;
  } catch {
    return null;
  }
  return sample;
}
