import { describe, expect, it, vi } from 'vitest';

import type { EngineHandoverSnapshot, EngineSnapshot } from '../../../src/engine/core/engine/snapshot';
import {
  GRADE_UNIFORM_KEYS,
  gradeReachedTarget,
  easeGradeValue,
  gradeUniformsFromLook,
} from '../../../src/engine/render/passes/grade-ease';
import { neutralGradeLook } from '../../../src/engine/render/grade-config';
import { createCoverPass } from '../../../src/engine/render/passes/cover-pass';
import {
  PASS_CHAIN_ORDER,
  dofEnabledForTier,
  frostRequested,
  passOrderForTier,
} from '../../../src/engine/render/passes/pass-chain-policy';
import {
  coverPassActive,
  effectiveCoverForRender,
  handoverRenderScale,
  shouldCaptureOutgoingFrame,
} from '../../../src/engine/render/passes/handover-render';
import { createPassWarmup } from '../../../src/engine/render/passes/pass-warmup';
import { createFrostPass } from '../../../src/engine/render/passes/frost-pass';
import { createFrostDrive, frostCursorUv } from '../../../src/engine/render/passes/frost-drive';
import { holdGradeForCover } from '../../../src/engine/render/passes/hold-grade-target';
import { readPalette } from '../../../src/engine/render/read-palette';

function snapshot(overrides: Partial<EngineSnapshot> = {}): EngineSnapshot {
  return {
    phase: 'running',
    loadProgress: 1,
    stageId: 'press-start',
    stageIndex: 0,
    totalProgress: 0,
    localProgress: 0,
    gate: null,
    handover: null,
    hint: null,
    tier: 'high',
    soundOn: true,
    sceneTone: 'dark',
    ...overrides,
  };
}

describe('pass chain policy', () => {
  it('lists composer pass order', () => {
    expect(PASS_CHAIN_ORDER).toEqual([
      'render',
      'dof',
      'frost',
      'front',
      'bloom',
      'toneMap',
      'grade',
      'cover',
    ]);
  });

  it('omits dof on the low tier', () => {
    expect(passOrderForTier('high', { frost: false, front: false })).toContain('dof');
    expect(passOrderForTier('low', { frost: false, front: false })).not.toContain('dof');
    expect(dofEnabledForTier('low')).toBe(false);
  });

  it('includes frost and front only when requested', () => {
    const withFrost = passOrderForTier('medium', { frost: true, front: false });
    const withFront = passOrderForTier('medium', { frost: false, front: true });
    expect(withFrost).toContain('frost');
    expect(withFrost).not.toContain('front');
    expect(withFront).toContain('front');
    expect(
      frostRequested(
        snapshot({
          phase: 'gate',
          gate: {
            shown: true,
            holdProgress: 0,
            strokeProgress: 0,
            strokeDrawing: false,
            strokeNearComplete: false,
            strokeSpeed: 0,
            strokeAccepted: false,
            holding: false,
            cover: 'shatter',
          },
        }),
      ),
    ).toBe(true);
    expect(frostRequested(snapshot({ phase: 'running' }))).toBe(false);
  });

  it('enables the cover pass only during a non-cut handover', () => {
    expect(coverPassActive(null)).toBe(false);
    expect(coverPassActive({ cover: 'cut', t: 1, swapped: true })).toBe(false);
    expect(coverPassActive({ cover: 'shatter', t: 0.2, swapped: false })).toBe(true);
  });

  it('drops render scale to 0.8 for non-cut covers', () => {
    expect(handoverRenderScale(null)).toBe(1);
    expect(handoverRenderScale({ cover: 'tunnel', t: 0.5, swapped: false })).toBe(0.8);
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
  it('exposes prototype grade uniform names', () => {
    expect(GRADE_UNIFORM_KEYS).toContain('saturation');
    expect(GRADE_UNIFORM_KEYS).toContain('rippleAt');
    expect(GRADE_UNIFORM_KEYS).toContain('tintAmount');
  });

  it('reaches the target exposure after enough time', () => {
    const target = gradeUniformsFromLook({ ...neutralGradeLook(), exposure: 0.5 });
  let current = gradeUniformsFromLook(neutralGradeLook());
    for (let i = 0; i < 120; i += 1) {
      current = {
        ...current,
        exposure: easeGradeValue(current.exposure, target.exposure, 1 / 60, false),
      };
    }
    expect(current.exposure).toBeCloseTo(0.5, 2);
    expect(gradeReachedTarget({ ...current, exposure: current.exposure }, target)).toBe(true);
  });
});

describe('pass warm-up', () => {
  it('fires once per pass id', () => {
    const warm = createPassWarmup();
    warm.request('frost');
    expect(warm.consumeWarmup('frost')).toBe(true);
    expect(warm.consumeWarmup('frost')).toBe(false);
    warm.request('frost');
    expect(warm.consumeWarmup('frost')).toBe(false);
  });
});

describe('gate frost drive', () => {
  it('keeps uWhite at zero when loading is done and the gate is not accepted', () => {
    const frost = createFrostPass();
    frost.resize(320, 180);
    const drive = createFrostDrive();
    const dt = 1 / 60;
    for (let i = 0; i < 120; i += 1) {
      const gate = {
        shown: true,
        holdProgress: 0,
        strokeProgress: 0,
        strokeDrawing: false,
        strokeNearComplete: false,
        strokeSpeed: 0,
        strokeAccepted: false,
        holding: false,
        cover: 'shatter' as const,
      };
      const out = drive.tick(dt, gate, false);
      frost.tick(0.1 * i, 16 / 9, frostCursorUv(0, 0), out.strokeStrength, out.freeze, out.melt, out.white, [0.96, 0.95, 0.91], [0.86, 0.87, 0.86]);
      frost.renderTrail({ setRenderTarget: vi.fn(), render: vi.fn() } as never, dt, out.sinceAccepted, out.spreadStep);
    }
    const uniforms = frost.readScreenUniforms();
    expect(uniforms.uWhite).toBe(0);
    expect(uniforms.uFreeze).toBeGreaterThan(0.5);
    expect(uniforms.uFreeze).toBeLessThanOrEqual(1);
    frost.dispose();
  });

  it('ramps shatter ripple from the hold button', () => {
    const palette = readPalette();
    const half = holdGradeForCover('shatter', 0.5, palette);
    expect(half.grade.ripple).toBeCloseTo(0.7, 5);
    expect(half.grade.rippleWidth).toBeCloseTo(0.275, 5);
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