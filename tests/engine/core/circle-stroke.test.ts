import { describe, expect, it, vi } from 'vitest';

import {
  createCircleStroke,
  DEFAULT_CIRCLE_STROKE_CONFIG,
  type StrokeSample,
} from '../../../src/engine/core/gates';

function circlePath(
  steps: number,
  radius = 0.35,
  cx = 0,
  cy = 0,
): StrokeSample[] {
  const out: StrokeSample[] = [];
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    out.push({ x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius });
  }
  return out;
}

function feed(stroke: ReturnType<typeof createCircleStroke>, samples: StrokeSample[]) {
  for (const s of samples) stroke.sample(s.x, s.y, s.t);
}

describe('createCircleStroke', () => {
  it('accepts a closed circle with enough samples', () => {
    const stroke = createCircleStroke();
    feed(stroke, circlePath(72));
    expect(stroke.end()).toBe(true);
  });

  it('rejects a line', () => {
    const stroke = createCircleStroke();
    const line: StrokeSample[] = [];
    for (let i = 0; i < 40; i += 1) {
      line.push({ x: -0.4 + (i / 39) * 0.8, y: 0 });
    }
    feed(stroke, line);
    expect(stroke.end()).toBe(false);
  });

  it('rejects a half circle', () => {
    const stroke = createCircleStroke();
    const half: StrokeSample[] = [];
    for (let i = 0; i < 40; i += 1) {
      const a = (i / 39) * Math.PI;
      half.push({ x: Math.cos(a) * 0.35, y: Math.sin(a) * 0.35 });
    }
    feed(stroke, half);
    expect(stroke.end()).toBe(false);
  });

  it('rejects a loose scribble', () => {
    const stroke = createCircleStroke();
    const scribble: StrokeSample[] = [];
    for (let i = 0; i < 50; i += 1) {
      scribble.push({
        x: Math.sin(i * 0.7) * 0.4,
        y: Math.cos(i * 1.3) * 0.25,
      });
    }
    feed(stroke, scribble);
    expect(stroke.end()).toBe(false);
  });

  it('keeps progress monotonic while tracing a circle', () => {
    const stroke = createCircleStroke();
    const samples = circlePath(80);
    let prev = 0;
    for (let i = 0; i < samples.length; i += 1) {
      stroke.sample(samples[i].x, samples[i].y);
      const p = stroke.progress();
      expect(p).toBeGreaterThanOrEqual(prev);
      prev = p;
    }
    expect(prev).toBeGreaterThan(0.9);
  });

  it('reuses stroke metrics until the sample count changes', () => {
    const atanSpy = vi.spyOn(Math, 'atan2');
    const stroke = createCircleStroke();
    const samples = circlePath(24);
    for (const s of samples) stroke.sample(s.x, s.y);
    atanSpy.mockClear();
    stroke.progress();
    stroke.nearComplete();
    const afterFirst = atanSpy.mock.calls.length;
    expect(afterFirst).toBeGreaterThan(0);
    stroke.progress();
    stroke.nearComplete();
    expect(atanSpy.mock.calls.length).toBe(afterFirst);
    stroke.sample(0.2, 0.2);
    stroke.progress();
    expect(atanSpy.mock.calls.length).toBeGreaterThan(afterFirst);
    atanSpy.mockRestore();
  });

  it('honours thresholds from config', () => {
    const tight = {
      ...DEFAULT_CIRCLE_STROKE_CONFIG,
      minSamples: 80,
    };
    const stroke = createCircleStroke(tight);
    feed(stroke, circlePath(48));
    expect(stroke.end()).toBe(false);
    const stroke2 = createCircleStroke(tight);
    feed(stroke2, circlePath(80));
    expect(stroke2.end()).toBe(true);
  });
});