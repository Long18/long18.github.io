const INK_FALLBACK = 'oklch(0.189 0.01 107)';

export type ClearCanvasOptions = {
  canvas: HTMLCanvasElement;
  pixelRatio: number;
  backgroundVar?: string;
};

function readCssColor(varName: string): string {
  const fromRoot = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  if (fromRoot) {
    return fromRoot;
  }
  return INK_FALLBACK;
}

function cssColorToRgb01(color: string): [number, number, number] {
  const probe = document.createElement('canvas');
  const ctx = probe.getContext('2d');
  if (!ctx) {
    return [20 / 255, 20 / 255, 15 / 255];
  }
  ctx.fillStyle = color;
  const computed = ctx.fillStyle;
  const match = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(computed);
  if (!match) {
    return [20 / 255, 20 / 255, 15 / 255];
  }
  return [
    Number(match[1]) / 255,
    Number(match[2]) / 255,
    Number(match[3]) / 255,
  ];
}

export function initClearCanvas(options: ClearCanvasOptions): () => void {
  const { canvas, pixelRatio, backgroundVar = '--color-ink' } = options;
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) {
    throw new Error('WebGL2 is not available');
  }

  const paint = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const backingW = Math.max(1, Math.floor(width * pixelRatio));
    const backingH = Math.max(1, Math.floor(height * pixelRatio));
    if (canvas.width !== backingW || canvas.height !== backingH) {
      canvas.width = backingW;
      canvas.height = backingH;
    }
    gl.viewport(0, 0, backingW, backingH);
    const [r, g, b] = cssColorToRgb01(readCssColor(backgroundVar));
    gl.clearColor(r, g, b, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };

  paint();
  window.addEventListener('resize', paint);
  return () => window.removeEventListener('resize', paint);
}