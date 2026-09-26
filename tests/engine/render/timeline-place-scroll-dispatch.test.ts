import { describe, expect, it, vi, afterEach } from 'vitest';
import type { EngineSnapshot } from '../../../src/engine/core/engine/snapshot';
import * as stageRegistry from '../../../src/engine/stages/stage-registry';
import { dispatchTimelinePlaceScroll } from '../../../src/engine/render/timeline-place-scroll-dispatch';

const snap = (stageId: string): EngineSnapshot => ({
  phase: 'running',
  loadProgress: 1,
  stageId,
  stageIndex: 0,
  totalProgress: 0.5,
  localProgress: 0.5,
  gate: null,
  handover: null,
  hint: null,
  tier: 'high',
  soundOn: false,
  sceneTone: 'light',
});

describe('dispatchTimelinePlaceScroll', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('dispatches scrollToLocal once per place poke', () => {
    const consumePlaceScroll = vi
      .fn()
      .mockReturnValueOnce(2)
      .mockReturnValue(null);
    vi.spyOn(stageRegistry, 'viewFor').mockReturnValue({
      consumePlaceScroll,
    } as never);

    const dispatched: unknown[] = [];
    const dispatch = (intent: unknown) => dispatched.push(intent);

    dispatchTimelinePlaceScroll(snap('player'), 4, dispatch);
    expect(dispatched).toHaveLength(0);
    expect(consumePlaceScroll).not.toHaveBeenCalled();

    dispatchTimelinePlaceScroll(snap('timeline'), 4, dispatch);
    expect(dispatched).toHaveLength(1);
    expect(dispatched[0]).toMatchObject({
      type: 'scrollToLocal',
      stageId: 'timeline',
    });

    dispatchTimelinePlaceScroll(snap('timeline'), 4, dispatch);
    expect(dispatched).toHaveLength(1);
    expect(consumePlaceScroll).toHaveBeenCalledTimes(2);
  });
});