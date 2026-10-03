import { describe, expect, it } from 'vitest';

import {
  VH_PER_KEY,
  VH_PER_TOUCH_PX,
  VH_PER_WHEEL,
  WHEEL_CLAMP_PX,
  keyDeltaVh,
  touchDeltaVh,
  wheelDeltaVh,
} from '../../../src/engine/input/scroll-input-constants';

describe('scroll-input-constants (Port stage-scroll.js)', () => {
  it('exports the reference wheel, touch and key rates', () => {
    expect(WHEEL_CLAMP_PX).toBe(500);
    expect(VH_PER_WHEEL).toBe(0.048);
    expect(VH_PER_TOUCH_PX).toBe(0.11);
    expect(VH_PER_KEY.ArrowDown).toBe(8);
    expect(VH_PER_KEY[' ']).toBe(35);
  });

  it('clamps wheel delta then multiplies by VH_PER_WHEEL', () => {
    expect(wheelDeltaVh(120)).toBeCloseTo(5.76, 5);
    expect(wheelDeltaVh(900)).toBeCloseTo(500 * VH_PER_WHEEL, 5);
  });

  it('scales touch drag by VH_PER_TOUCH_PX', () => {
    expect(touchDeltaVh(50)).toBeCloseTo(5.5, 5);
  });

  it('resolves keyboard deltas including shift-space as page up', () => {
    expect(keyDeltaVh('ArrowDown', false)).toBe(8);
    expect(keyDeltaVh(' ', true)).toBe(-35);
    expect(keyDeltaVh('End', false)).toBe(1e4);
  });
});