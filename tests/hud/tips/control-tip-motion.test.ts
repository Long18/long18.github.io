import { describe, expect, it } from 'vitest';

import { controlTipMotionClass } from '../../../src/hud/tips/control-tip-motion';

describe('controlTipMotionClass', () => {
  it('omits slide animation when reduced motion is preferred', () => {
    expect(controlTipMotionClass(true)).toBe('');
    expect(controlTipMotionClass(false)).toContain('hud-control-tip-in');
  });
});