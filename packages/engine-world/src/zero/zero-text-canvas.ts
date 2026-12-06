import { CanvasTexture, SRGBColorSpace } from 'three';

import { STAGE_SCRIPT_FAMILY, STAGE_SERIF_FAMILY } from '@long18/engine-world';
import { wrapWords } from './zero-text-lines';
import { stageTiers } from './zero-text-tiers';

const SIZE = 150; // the key word's serif size in canvas pixels
const SMALL = 0.3; // the small tiers over the key size, as in Zero's "That's" over "Bullsh*t"
const SWASH = 1.55; // the script capital over the key size: Zero's swashes rise above and loop below the serif
const OVERLAP = 0.9; // the serif rest of the key tucks just inside the swash's ink
const TRACK = -0.03; // Zero's serif is set tight, in em
const WRAP = 16; // characters per small row
const PAD = 0.25; // room for the reveal's blur, as a share of the key size

type Run = { text: string; font: string; size: number; x: number; y: number };

const serif = (px: number) => `400 ${px}px ${STAGE_SERIF_FAMILY}`;
const script = (px: number) => `400 ${px}px ${STAGE_SCRIPT_FAMILY}`;

function measure(g: CanvasRenderingContext2D, run: Run) {
  g.font = run.font;
  if ('letterSpacing' in g) g.letterSpacing = run.font.includes('Imperial') ? '0px' : `${TRACK * run.size}px`;
  return g.measureText(run.text);
}

/** Zero's composition for one line: small words above-left, the key word large with a script capital, small words below-right. */
function compose(g: CanvasRenderingContext2D, text: string): Run[] {
  const { before, key, after } = stageTiers(text);
  const small = SIZE * SMALL;
  const runs: Run[] = [];
  let restX = 0;
  let top = -SIZE * 0.82; // a serif key's cap height; a script word sits lower, so the tier above comes closer
  let keyRight = 0;
  if (/^\p{Lu}/u.test(key)) {
    const cap: Run = { text: key[0]!, font: script(SIZE * SWASH), size: SIZE * SWASH, x: 0, y: 0 };
    // the ink's right edge, not the advance: a swash's main stroke sits right of its advance and the rest would cover it
    const capInk = measure(g, cap);
    restX = capInk.actualBoundingBoxRight * OVERLAP;
    top = Math.min(top, -capInk.actualBoundingBoxAscent - SIZE * SMALL * 0.15); // the tier above clears the swash's top loop
    const rest: Run = { text: key.slice(1), font: serif(SIZE), size: SIZE, x: restX, y: 0 };
    keyRight = restX + measure(g, rest).width;
    runs.push(cap, rest);
  } else {
    const whole: Run = { text: key, font: script(SIZE * 1.25), size: SIZE * 1.25, x: 0, y: 0 };
    keyRight = measure(g, whole).width;
    top = -SIZE * 0.6;
    runs.push(whole);
  }
  const lead = small * 1.05;
  const above = before ? wrapWords(before, WRAP) : [];
  above.forEach((row, i) => runs.push({ text: row, font: serif(small), size: small, x: restX, y: top - (above.length - 1 - i) * lead }));
  (after ? wrapWords(after, WRAP) : []).forEach((row, i) => {
    const run: Run = { text: row, font: serif(small), size: small, x: 0, y: SIZE * 0.2 + small + i * lead };
    run.x = Math.max(0, keyRight - measure(g, run).width);
    runs.push(run);
  });
  return runs;
}

/**
 * One stage line drawn once to a canvas in Zero's type (D51), after both faces load so the canvas never changes size once
 * uploaded. Resolves to the texture and its width over height.
 */
export async function drawStageLine(text: string, colour: number | string): Promise<{ texture: CanvasTexture; aspect: number }> {
  const plain = text.replace(/\*/g, '');
  await Promise.all([document.fonts?.load(serif(SIZE), plain), document.fonts?.load(script(SIZE), plain)]).catch(() => undefined);
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d');
  if (!g) throw new Error('2d canvas unavailable');
  const runs = compose(g, text);
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const run of runs) {
    const m = measure(g, run);
    x0 = Math.min(x0, run.x - m.actualBoundingBoxLeft);
    x1 = Math.max(x1, run.x + Math.max(m.width, m.actualBoundingBoxRight));
    y0 = Math.min(y0, run.y - m.actualBoundingBoxAscent);
    y1 = Math.max(y1, run.y + m.actualBoundingBoxDescent);
  }
  const pad = SIZE * PAD;
  canvas.width = Math.max(1, Math.ceil(x1 - x0 + pad * 2));
  canvas.height = Math.max(1, Math.ceil(y1 - y0 + pad * 2));
  const cssColour = typeof colour === 'number' ? '#' + colour.toString(16).padStart(6, '0') : colour;
  for (const run of runs) {
    measure(g, run); // resizing reset the context: font and tracking again
    g.fillStyle = cssColour;
    g.textBaseline = 'alphabetic';
    g.fillText(run.text, run.x - x0 + pad, run.y - y0 + pad);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return { texture, aspect: canvas.width / canvas.height };
}
