import { describe, expect, it } from 'vitest';

import { createScroll } from '../../../src/engine/core/scroll/scroll';

describe('createScroll', () => {
  it('starts at zero', () => {
    const scroll = createScroll();
    expect(scroll.target).toBe(0);
    expect(scroll.position).toBe(0);
    expect(scroll.speed).toBe(0);
  });

  it('eases position toward target', () => {
    const scroll = createScroll();
    scroll.scrollBy(1);
    expect(scroll.target).toBe(1);
    scroll.step(1 / 60);
    expect(scroll.position).toBeGreaterThan(0);
    expect(scroll.position).toBeLessThan(1);
  });

  it('reaches the same end position at 30, 60, and 144 Hz', () => {
    const run = (hz: number) => {
      const scroll = createScroll();
      scroll.scrollBy(4);
      const dt = 1 / hz;
      const frames = Math.ceil(8 * hz);
      for (let i = 0; i < frames; i += 1) scroll.step(dt);
      return scroll.position;
    };
    const p30 = run(30);
    const p60 = run(60);
    const p144 = run(144);
    expect(Math.abs(p30 - p60)).toBeLessThan(0.05);
    expect(Math.abs(p60 - p144)).toBeLessThan(0.05);
    expect(Math.abs(p30 - p144)).toBeLessThan(0.05);
  });

  it('clamps target and position', () => {
    const scroll = createScroll();
    scroll.clamp(0, 2);
    scroll.scrollBy(10);
    expect(scroll.target).toBe(2);
    scroll.scrollBy(-20);
    expect(scroll.target).toBe(0);
    scroll.driveTo(5, 0);
    expect(scroll.target).toBe(2);
    scroll.step(1 / 60);
    expect(scroll.position).toBeLessThanOrEqual(2);
  });

  it('hold freezes scroll input', () => {
    const scroll = createScroll();
    scroll.scrollBy(1);
    scroll.hold(true);
    scroll.scrollBy(2);
    expect(scroll.target).toBe(1);
    scroll.hold(false);
    scroll.scrollBy(1);
    expect(scroll.target).toBe(2);
  });

  it('driveTo completes a linear target move and ignores input', () => {
    const scroll = createScroll();
    scroll.driveTo(3, 1);
    scroll.scrollBy(100);
    expect(scroll.target).toBe(0);
    const dt = 1 / 120;
    for (let t = 0; t < 1; t += dt) scroll.step(dt);
    expect(scroll.target).toBeCloseTo(3, 2);
    for (let i = 0; i < 240; i += 1) scroll.step(dt);
    expect(scroll.target).toBe(3);
    expect(scroll.position).toBeCloseTo(3, 2);
  });

  it('reports speed sign while moving and decay when idle', () => {
    const scroll = createScroll();
    const dt = 1 / 60;
    scroll.scrollBy(2);
    scroll.step(dt);
    expect(scroll.speed).toBeGreaterThan(0);

    const peak = scroll.speed;
    for (let i = 0; i < 120; i += 1) scroll.step(dt);
    expect(Math.abs(scroll.speed)).toBeLessThan(Math.abs(peak));
    expect(Math.abs(scroll.speed)).toBeLessThan(0.1);

    scroll.scrollBy(-1);
    scroll.step(dt);
    expect(scroll.speed).toBeLessThan(0);
  });
});