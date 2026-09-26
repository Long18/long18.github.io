import { describe, expect, it } from 'vitest';

import {
  GATE_RING_CIRCUMFERENCE,
  gateRingDashOffset,
} from '../../../src/hud/gate/gate-ring';
import { gateAriaKey, gateLabelKey } from '../../../src/hud/gate/gate-label-key';
import { hintVisible, resolveHintI18nKey } from '../../../src/hud/gate/hint-key';
import { formatLoaderCount } from '../../../src/hud/gate/loader-count';

describe('gate ring', () => {
  it('offsets stroke from hold progress', () => {
    expect(gateRingDashOffset(0)).toBe(GATE_RING_CIRCUMFERENCE);
    expect(gateRingDashOffset(1)).toBe(0);
    expect(gateRingDashOffset(0.5)).toBeCloseTo(GATE_RING_CIRCUMFERENCE * 0.5);
  });

  it('clamps out-of-range progress', () => {
    expect(gateRingDashOffset(-1)).toBe(GATE_RING_CIRCUMFERENCE);
    expect(gateRingDashOffset(2)).toBe(0);
  });

  it('uses the greater of hold and stroke progress', () => {
    expect(gateRingDashOffset(0.2, 0.7)).toBeCloseTo(
      GATE_RING_CIRCUMFERENCE * 0.3,
    );
  });
});

describe('gate labels', () => {
  it('uses start copy on the first stage', () => {
    expect(gateAriaKey(0)).toBe('hud.gate.ariaStart');
    expect(gateLabelKey(0)).toBe('hud.gate.labelStart');
  });

  it('uses continue copy on later stages', () => {
    expect(gateAriaKey(1)).toBe('hud.gate.ariaContinue');
    expect(gateLabelKey(2)).toBe('hud.gate.labelContinue');
  });
});

describe('hint keys', () => {
  it('hides while the gate shows', () => {
    expect(resolveHintI18nKey('gate', 'hold', true)).toBeNull();
    expect(hintVisible('gate', 'hold', true)).toBe(false);
  });

  it('maps scroll, hold, and loading', () => {
    expect(resolveHintI18nKey('running', 'scroll', false)).toBe('hud.hint.scroll');
    expect(resolveHintI18nKey('gate', 'hold', false)).toBe('hud.hint.hold');
    expect(resolveHintI18nKey('loading', null, false)).toBe('hud.hint.loading');
  });
});

describe('loader count', () => {
  it('pads to two digits', () => {
    expect(formatLoaderCount(0)).toBe('00');
    expect(formatLoaderCount(42.9)).toBe('42');
    expect(formatLoaderCount(100)).toBe('100');
  });
});