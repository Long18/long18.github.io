import type { StagePalette } from '../stages/stage-context';

const FALLBACKS: StagePalette = {
  ink: '#14140f',
  inkRaised: '#24241d',
  paper: '#f4f3ef',
  paperSunk: '#e7e5dd',
  accentSoft: '#f8e08a',
  accent: '#f2c31a',
  accentStrong: '#c98f06',
  signal: '#c0342a',
};

const TOKEN_KEYS: Array<keyof StagePalette> = [
  'ink',
  'inkRaised',
  'paper',
  'paperSunk',
  'accentSoft',
  'accent',
  'accentStrong',
  'signal',
];

const CSS_VAR: Record<keyof StagePalette, string> = {
  ink: '--color-ink',
  inkRaised: '--color-ink-raised',
  paper: '--color-paper',
  paperSunk: '--color-paper-sunk',
  accentSoft: '--color-accent-soft',
  accent: '--color-accent',
  accentStrong: '--color-accent-strong',
  signal: '--color-signal',
};

function cssColorToHex(color: string, fallback: string): string {
  const probe = document.createElement('canvas');
  const ctx = probe.getContext('2d');
  if (!ctx) return fallback;
  ctx.fillStyle = color;
  const computed = ctx.fillStyle;
  return typeof computed === 'string' && computed.startsWith('#')
    ? computed
    : fallback;
}

/** Read design tokens once for every stage view build. */
export function readPalette(): StagePalette {
  if (typeof getComputedStyle !== 'function' || typeof document === 'undefined') {
    return { ...FALLBACKS };
  }
  const root = getComputedStyle(document.documentElement);
  const palette = { ...FALLBACKS };

  for (const key of TOKEN_KEYS) {
    const raw = root.getPropertyValue(CSS_VAR[key]).trim();
    palette[key] = cssColorToHex(raw || FALLBACKS[key], FALLBACKS[key]);
  }

  return palette;
}