import { describe, expect, it } from 'vitest';

import { clampPan, panStep, zoomAt, type Pan } from '../../../src/engine/stages/explore/explore-pan';
import { markerSpot, START_ZOOM } from '../../../src/engine/stages/explore/explore-marker-spot';

const pan = (over: Partial<Pan> = {}): Pan => ({ x: 0, y: 0, zoom: 1, vx: 0, vy: 0, ...over });
const toMap = (p: Pan, sx: number, sy: number) => ({ x: (sx - p.x) / p.zoom, y: (sy - p.y) / p.zoom });

describe('zoomAt', () => {
  it('keeps the point under the cursor fixed in map space', () => {
    const before = pan({ x: -120, y: 40, zoom: 1.4 });
    const after = zoomAt(before, 1.5, 300, 200);
    expect(after.zoom).toBeCloseTo(2.1);
    const a = toMap(before, 300, 200);
    const b = toMap(after, 300, 200);
    expect(b.x).toBeCloseTo(a.x);
    expect(b.y).toBeCloseTo(a.y);
  });

  it('clamps zoom at 0.6 and 3', () => {
    expect(zoomAt(pan(), 100, 0, 0).zoom).toBe(3);
    expect(zoomAt(pan(), 0.01, 0, 0).zoom).toBe(0.6);
  });

  it('does not mutate its input', () => {
    const p = pan();
    zoomAt(p, 2, 10, 10);
    expect(p).toEqual(pan());
  });
});

describe('panStep', () => {
  it('slows vx=100 below 1 within 2 s of 1/60 s frames', () => {
    let p = pan({ vx: 100 });
    for (let i = 0; i < 120; i += 1) p = panStep(p, 1 / 60);
    expect(Math.abs(p.vx)).toBeLessThan(1);
    expect(p.x).toBeGreaterThan(0);
  });

  it('applies friction 0.9 per 1/60 s', () => {
    expect(panStep(pan({ vx: 100 }), 1 / 60).vx).toBeCloseTo(90);
  });

  it('writes into out when given, so the frame loop allocates nothing', () => {
    const p = pan({ vx: 60 });
    expect(panStep(p, 1 / 60, p)).toBe(p);
    expect(p.x).toBeCloseTo(1);
  });
});

describe('clampPan', () => {
  const frame = { w: 1000, h: 600 };
  it('stops a zoomed-in map from leaving the frame', () => {
    expect(clampPan(pan({ x: 300, y: 300, zoom: 2 }), frame)).toMatchObject({ x: 0, y: 0 });
    expect(clampPan(pan({ x: -5000, y: -5000, zoom: 2 }), frame)).toMatchObject({ x: -1000, y: -600 });
  });

  it('keeps a zoomed-out map inside the frame', () => {
    expect(clampPan(pan({ x: -50, y: 900, zoom: 0.6 }), frame)).toMatchObject({ x: 0, y: 240 });
  });

  it('kills velocity on the clamped axis', () => {
    expect(clampPan(pan({ x: 10, vx: 50, vy: 5, zoom: 2 }), frame)).toMatchObject({ vx: 0, vy: 5 });
  });
});

describe('markerSpot', () => {
  it('is deterministic and inside the map', () => {
    for (let n = 1; n <= 20; n += 1) {
      for (let i = 0; i < n; i += 1) {
        const s = markerSpot(i, n);
        expect(s).toEqual(markerSpot(i, n));
        expect(s.x).toBeGreaterThanOrEqual(0.1);
        expect(s.x).toBeLessThanOrEqual(0.9);
        expect(s.y).toBeGreaterThanOrEqual(0.1);
        expect(s.y).toBeLessThanOrEqual(0.9);
      }
    }
  });
});

describe('markerSpot at the start zoom', () => {
  it('puts every marker inside the visible window with room for the pin', () => {
    const w = 460; // phone frame, px
    const start = zoomAt(pan(), START_ZOOM, w / 2, w / 2);
    for (let n = 1; n <= 40; n += 1) {
      for (let i = 0; i < n; i += 1) {
        const s = markerSpot(i, n);
        for (const v of [start.x + start.zoom * s.x * w, start.y + start.zoom * s.y * w]) {
          expect(v).toBeGreaterThanOrEqual(0.05 * w);
          expect(v).toBeLessThanOrEqual(0.95 * w);
        }
      }
    }
  });
});
