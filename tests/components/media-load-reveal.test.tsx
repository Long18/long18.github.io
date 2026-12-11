import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

import { MediaLoadReveal } from '../../src/components/media-load-reveal/media-load-reveal';
import { MediaRevealOff } from '../../src/components/media-load-reveal/media-reveal-off';
import {
  VARIANTS,
  acquireDissolveSlot,
  cellDistance,
  cellSizePx,
  easeOutCubic,
  hashSeed,
  pickVariant,
  releaseDissolveSlot,
  resetDissolveSlots,
  MAX_CONCURRENT_DISSOLVES,
} from '../../src/components/media-load-reveal/pixel-dissolve';

afterEach(() => {
  resetDissolveSlots();
});

describe('hashSeed / pickVariant', () => {
  it('hashes the same seed to the same value', () => {
    expect(hashSeed('media-42')).toBe(hashSeed('media-42'));
    expect(hashSeed('a')).not.toBe(hashSeed('b'));
  });

  it('picks a stable variant in the family', () => {
    const v = pickVariant('project-cover-1');
    expect(VARIANTS).toContain(v);
    expect(pickVariant('project-cover-1')).toBe(v);
  });

  it('spreads seeds across more than one variant', () => {
    const seen = new Set(Array.from({ length: 40 }, (_, i) => pickVariant(`seed-${i}`)));
    expect(seen.size).toBeGreaterThan(1);
  });
});

describe('cellDistance', () => {
  it('is lowest near the centre for radial and diamond', () => {
    const cols = 11;
    const rows = 11;
    const mid = cellDistance('radial', 5, 5, cols, rows, 1);
    const edge = cellDistance('radial', 0, 0, cols, rows, 1);
    expect(mid).toBeLessThan(edge);
    expect(cellDistance('diamond', 5, 5, cols, rows, 1)).toBeLessThan(
      cellDistance('diamond', 0, 10, cols, rows, 1),
    );
  });

  it('spiral and noisyRadial stay finite', () => {
    for (const variant of ['spiral', 'noisyRadial'] as const) {
      const d = cellDistance(variant, 2, 3, 8, 8, 99);
      expect(Number.isFinite(d)).toBe(true);
      expect(d).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('cellSizePx', () => {
  it('uses coarse cells for thumbs under 80px', () => {
    expect(cellSizePx(40, 40)).toBeGreaterThanOrEqual(4);
    expect(cellSizePx(40, 40)).toBeLessThanOrEqual(8);
  });

  it('uses 6–10px cells for large frames', () => {
    expect(cellSizePx(400, 300)).toBe(10);
    expect(cellSizePx(120, 120)).toBe(8);
  });
});

describe('easeOutCubic', () => {
  it('clamps and ends at 1', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(2)).toBe(1);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
  });
});

describe('dissolve slot cap', () => {
  it('queues past the concurrent limit', async () => {
    const held: Array<Promise<void>> = [];
    for (let i = 0; i < MAX_CONCURRENT_DISSOLVES; i++) held.push(acquireDissolveSlot());
    await Promise.all(held);

    let released = false;
    const waiter = acquireDissolveSlot().then(() => {
      released = true;
    });
    await Promise.resolve();
    expect(released).toBe(false);

    releaseDissolveSlot();
    await waiter;
    expect(released).toBe(true);

    for (let i = 0; i < MAX_CONCURRENT_DISSOLVES; i++) releaseDissolveSlot();
  });
});

describe('MediaLoadReveal reduced motion', () => {
  it('skips the canvas and uses the static waiting class', () => {
    const matchMedia = vi.fn().mockReturnValue({ matches: true, addEventListener: () => {}, removeEventListener: () => {} });
    vi.stubGlobal('matchMedia', matchMedia);
    const markup = renderToStaticMarkup(
      <MediaLoadReveal seed="avatar">
        <img src="/a.webp" alt="" />
      </MediaLoadReveal>,
    );
    expect(markup).toContain('is-waiting-static');
    expect(markup).not.toContain('media-load-reveal__canvas');
    vi.unstubAllGlobals();
  });
});

describe('MediaLoadReveal under MediaRevealOff', () => {
  it('renders the media as is: no wrapper, no canvas, no hidden phase', () => {
    const markup = renderToStaticMarkup(
      <MediaRevealOff.Provider value>
        <MediaLoadReveal seed="hero">
          <img src="/a.webp" alt="" />
        </MediaLoadReveal>
      </MediaRevealOff.Provider>,
    );
    expect(markup).not.toContain('media-load-reveal');
    expect(markup).toContain('crossorigin="anonymous"');
  });
});
