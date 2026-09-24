import { describe, expect, it, vi } from 'vitest';

import { STAGES } from '../../../src/content/stages';
import type { StageView } from '../../../src/engine/stages/stage-view';
import { toStageSegment } from '../../../src/engine/stages/stage-segment';

function fakeView(): { view: StageView<unknown>; state: { endState: boolean } } {
  const state = { endState: false };
  const view: StageView<unknown> = {
    build: vi.fn(),
    enter: vi.fn(),
    scrub: vi.fn((t: number) => {
      if (t >= 1) state.endState = true;
    }),
    update: vi.fn(),
    teardown: vi.fn(),
  };
  return { view, state };
}

describe('toStageSegment', () => {
  it('forwards hooks to the view when present', () => {
    const { view } = fakeView();
    const hold = vi.fn();
    const holdCancel = vi.fn();
    const holdLook = vi.fn();
    const viewWithHold = { ...view, hold, holdCancel, holdLook };
    const segment = toStageSegment(STAGES[1], viewWithHold);

    segment.enter();
    segment.scrub(0.5);
    segment.update(0.016, 2);
    segment.teardown();
    segment.hold?.(0.4);
    segment.holdCancel?.();
    segment.holdLook?.(0.4);

    expect(view.enter).toHaveBeenCalledTimes(1);
    expect(view.scrub).toHaveBeenCalledWith(0.5);
    expect(view.update).toHaveBeenCalledWith(0.016, 2);
    expect(view.teardown).toHaveBeenCalledTimes(1);
    expect(hold).toHaveBeenCalledWith(0.4);
    expect(holdCancel).toHaveBeenCalledTimes(1);
    expect(holdLook).toHaveBeenCalledWith(0.4);
  });

  it('no-ops hooks without a view', () => {
    const segment = toStageSegment(STAGES[1]);
    expect(() => {
      segment.enter();
      segment.scrub(1);
      segment.update(0.016, 0);
      segment.teardown();
    }).not.toThrow();
  });

  it('jump replay reaches end state via enter, full scrub, and teardown', () => {
    const { view, state } = fakeView();
    const segment = toStageSegment(STAGES[1], view);

    segment.enter();
    segment.scrub(1);
    segment.teardown();

    expect(state.endState).toBe(true);
  });

  it('keeps gate and cover mapping from content', () => {
    const hold = toStageSegment(STAGES[2]);
    expect(hold.gate).toEqual({ kind: 'hold', duration: 1.5 });

    const runsOn = toStageSegment(STAGES[1]);
    expect(runsOn.gate).toEqual({ kind: 'auto', threshold: 0.99 });
    expect(runsOn.cover).toBe('paper');
  });
});