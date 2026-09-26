import { describe, expect, it, vi } from 'vitest';
import type { EngineSnapshot } from '../../../src/engine/core/engine/snapshot';
import { createQualityFollow } from '../../../src/engine/render/quality-follow';
import type { RendererHost } from '../../../src/engine/render/renderer-host';

function snap(tier: EngineSnapshot['tier']): EngineSnapshot {
  return {
    phase: 'running',
    loadProgress: 1,
    stageId: 'player',
    stageIndex: 0,
    totalProgress: 0,
    localProgress: 0,
    gate: null,
    handover: null,
    hint: null,
    tier,
    soundOn: false,
    sceneTone: 'dark',
  };
}

describe('createQualityFollow', () => {
  it('calls setTier only when snapshot tier changes', () => {
    const setTier = vi.fn();
    const host = { setTier } as unknown as RendererHost;
    const follow = createQualityFollow();

    follow.follow(host, snap('high'));
    expect(setTier).toHaveBeenCalledTimes(1);
    expect(setTier).toHaveBeenCalledWith('high');

    follow.follow(host, snap('high'));
    expect(setTier).toHaveBeenCalledTimes(1);

    follow.follow(host, snap('medium'));
    expect(setTier).toHaveBeenCalledTimes(2);
    expect(setTier).toHaveBeenLastCalledWith('medium');
  });
});