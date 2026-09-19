/* eslint-disable @typescript-eslint/ban-ts-comment -- node:fs read of tokens.css */
// @ts-nocheck
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const tokensPath = join(dirname(fileURLToPath(import.meta.url)), '../../src/styles/tokens.css');

const HUD_COLOUR_TOKEN = /^--hud-(fg|fg-muted|surface|surface-hover|border|line|line-strong|shadow)$/;

function blockForSelector(css: string, selector: string): string {
  const start = css.indexOf(selector);
  if (start === -1) return '';
  const brace = css.indexOf('{', start);
  let depth = 0;
  for (let i = brace; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    if (css[i] === '}') {
      depth -= 1;
      if (depth === 0) return css.slice(brace + 1, i);
    }
  }
  return '';
}

function hudColourTokensInBlock(block: string): string[] {
  const names: string[] = [];
  for (const match of block.matchAll(/(--hud-[\w-]+)\s*:/g)) {
    const name = match[1];
    if (HUD_COLOUR_TOKEN.test(name)) names.push(name);
  }
  return names;
}

describe('hud tone tokens', () => {
  const source = readFileSync(tokensPath, 'utf8');
  const themeBlock = blockForSelector(source, '@theme');
  const lightBlock = blockForSelector(source, ".hud[data-tone='light']");

  it('declares dark-scene HUD colour tokens in @theme', () => {
    const dark = hudColourTokensInBlock(themeBlock);
    expect(dark.sort()).toEqual(
      [
        '--hud-border',
        '--hud-fg',
        '--hud-fg-muted',
        '--hud-line',
        '--hud-line-strong',
        '--hud-shadow',
        '--hud-surface',
        '--hud-surface-hover',
      ].sort(),
    );
  });

  it('overrides every dark HUD colour under .hud[data-tone=light]', () => {
    const dark = hudColourTokensInBlock(themeBlock);
    const light = new Set(hudColourTokensInBlock(lightBlock));
    const missing = dark.filter((token) => !light.has(token));
    expect(missing, `missing light overrides: ${missing.join(', ')}`).toEqual([]);
  });

  it('transitions HUD colours over --duration-theme (600ms)', () => {
    expect(source).toContain('--duration-theme: 600ms');
    expect(source).toMatch(/\.hud[\s\S]*var\(--duration-theme\)/);
  });
});