const INK_FALLBACK = 'oklch(0.189 0.01 107)';
const INK_HEX_FALLBACK = '#14140f';

function cssColorToHex(color: string): string {
  const probe = document.createElement('canvas');
  const ctx = probe.getContext('2d');
  if (!ctx) {
    return INK_HEX_FALLBACK;
  }
  ctx.fillStyle = color;
  const computed = ctx.fillStyle;
  return typeof computed === 'string' && computed.startsWith('#')
    ? computed
    : INK_HEX_FALLBACK;
}

export function readSceneBackdropColor(cssVar = '--color-ink'): string {
  const fromRoot = getComputedStyle(document.documentElement)
    .getPropertyValue(cssVar)
    .trim();
  return cssColorToHex(fromRoot || INK_FALLBACK);
}