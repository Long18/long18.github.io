import { describe, expect, it } from 'vitest';

import {
  dragSubjectYaw,
  isClickNotDrag,
  stepSubjectYaw,
  type SubjectYawState,
} from '../../../src/engine/render/subject-touch-yaw';

describe('subject-touch yaw', () => {
  it('treats small movement as click not drag', () => {
    expect(isClickNotDrag(0, 0, 0.005, 0)).toBe(true);
    expect(isClickNotDrag(0, 0, 0.1, 0)).toBe(false);
  });

  it('decays inertia and eases offset back toward zero', () => {
    const state: SubjectYawState = { offset: 0.6, velocity: 0 };
    for (let i = 0; i < 120; i += 1) {
      stepSubjectYaw(state, 1 / 60, false, false);
    }
    expect(Math.abs(state.offset)).toBeLessThan(0.05);
    expect(Math.abs(state.velocity)).toBeLessThan(0.05);
  });

  it('does not zero offset each frame under reduced motion when not dragging', () => {
    const state: SubjectYawState = { offset: 0.8, velocity: 0.2 };
    stepSubjectYaw(state, 1 / 60, false, true);
    expect(state.offset).toBe(0.8);
    expect(state.velocity).toBe(0);
  });

  it('applies drag delta directly under reduced motion', () => {
    const state: SubjectYawState = { offset: 0, velocity: 0 };
    dragSubjectYaw(state, 0.05, true);
    expect(state.offset).toBeGreaterThan(0);
    expect(state.velocity).toBe(0);
  });
});