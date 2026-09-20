import { describe, expect, it, vi } from 'vitest';

import type { EngineHandoverSnapshot } from '../../../src/engine/core/engine/snapshot';
import { gradeReachedTarget } from '../../../src/engine/render/passes/grade-ease';
import { easeGradeValue } from '../../../src/engine/render/passes/grade-ease';
import {
  PASS_CHAIN_ORDER,
  coverPassActive,
  effectiveCoverForRender,
  handoverRenderScale,
  shouldCaptureOutgoingFrame,
} from '../../../src/engine/render/passes/handover-render';
import { NEUTRAL_GRADE } from '../../../src/engine/render/grade-config';
import { createCoverPass } from '../../../src/engine/render/passes/cover-pass';

describe('pass chain policy', () => {
  it('lists composer pass order', () => {
    expect(PASS_CHAIN_ORDER).toEqual(['render', 'grade', 'cover', 'output']);
  });

  it('enables the cover pass only during a non-cut handover', () => {
    expect(coverPassActive(null)).toBe(false);
    expect(
      coverPassActive({ cover: 'cut', t: 1, swapped: true }),
    ).toBe(false);
    expect(
      coverPassActive({ cover: 'shatter', t: 0.2, swapped: false }),
    ).toBe(true);
  });

  it('drops render scale to 0.8 for non-cut covers', () => {
    expect(handoverRenderScale(null)).toBe(1);
    expect(handoverRenderScale({ cover: 'tunnel', t: 0.5, swapped: false })).toBe(
      0.8,
    );
    expect(handoverRenderScale({ cover: 'cut', t: 1, swapped: true })).toBe(1);
  });

  it('maps reduced motion covers to cut at render time', () => {
    expect(effectiveCoverForRender('tunnel', true)).toBe('cut');
    expect(effectiveCoverForRender('shatter', true)).toBe('cut');
    expect(effectiveCoverForRender('tunnel', false)).toBe('tunnel');
  });

  it('needs one outgoing capture for shatter', () => {
    const handover: EngineHandoverSnapshot = { cover: 'shatter', t: 0, swapped: false };
    expect(shouldCaptureOutgoingFrame(handover, false, false)).toBe(true);
    expect(shouldCaptureOutgoingFrame(handover, true, false)).toBe(false);
  });
});

describe('grade easing', () => {
  it('reaches the target exposure after enough time', () => {
    let current: number = NEUTRAL_GRADE.exposure;
    for (let i = 0; i < 120; i += 1) {
      current = easeGradeValue(current, 0.5, 1 / 60, false);
    }
    expect(current).toBeCloseTo(0.5, 2);
    expect(
      gradeReachedTarget(
        {
          exposure: current,
          contrast: NEUTRAL_GRADE.contrast,
          tint: 0,
          vignette: NEUTRAL_GRADE.vignette,
          grain: NEUTRAL_GRADE.grain,
          paper: 0,
        },
        {
          exposure: 0.5,
          contrast: NEUTRAL_GRADE.contrast,
          tint: 0,
          vignette: NEUTRAL_GRADE.vignette,
          grain: NEUTRAL_GRADE.grain,
          paper: 0,
        },
      ),
    ).toBe(true);
  });
});

describe('cover pass capture', () => {
  it('calls frameKept once when capturing the outgoing frame', () => {
    const cover = createCoverPass();
    cover.resize(64, 64);
    const frameKept = vi.fn();
    const renderer = {
      getClearColor: vi.fn(() => ({ copy: vi.fn() })),
      getClearAlpha: vi.fn(() => 1),
      setRenderTarget: vi.fn(),
      clear: vi.fn(),
      render: vi.fn(),
      setClearColor: vi.fn(),
    };
    cover.captureOutgoing(renderer as never, {} as never, {} as never, frameKept);
    cover.captureOutgoing(renderer as never, {} as never, {} as never, frameKept);
    expect(frameKept).toHaveBeenCalledTimes(1);
    cover.dispose();
  });
});