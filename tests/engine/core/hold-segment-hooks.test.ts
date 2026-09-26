import { describe, expect, it, vi } from 'vitest';

import { createHold } from '../../../src/engine/core/gates';
import {
  ensureHold,
  resetHold,
  tickRunningFrame,
  tickSegmentHoldHooks,
  type GateAdvanceState,
} from '../../../src/engine/core/engine/stage-advance';
import { holdGate } from '../../../src/engine/core/gates';
import { createScroll } from '../../../src/engine/core/scroll/scroll';
import { createTimeline, type Segment } from '../../../src/engine/core/timeline/timeline';

function mkHoldSegment(): {
  segment: Segment;
  hold: ReturnType<typeof vi.fn<(p: number) => void>>;
  holdLook: ReturnType<typeof vi.fn<(p: number) => void>>;
} {
  const hold = vi.fn<(p: number) => void>();
  const holdLook = vi.fn<(p: number) => void>();
  const segment: Segment = {
    id: 'gate',
    length: 100,
    kind: 'gate',
    enter: vi.fn(),
    scrub: vi.fn(),
    update: vi.fn(),
    teardown: vi.fn(),
    gate: holdGate(0.2),
    hold,
    holdCancel: vi.fn<() => void>(),
    holdLook,
  };
  return { segment, hold, holdLook };
}

describe('tickSegmentHoldHooks', () => {
  it('calls hold and holdLook while progress is above zero', () => {
    const { segment, hold: onHold, holdLook: onLook } = mkHoldSegment();
    const hold = createHold({ duration: 1 });
    hold.press();
    hold.step(0.25);
    tickSegmentHoldHooks(segment, hold);
    expect(onHold).toHaveBeenCalledWith(hold.progress);
    expect(onLook).toHaveBeenCalledWith(hold.progress);
  });

  it('delivers p=1 once when the hold completes', () => {
    const { segment, hold: onHold, holdLook: onLook } = mkHoldSegment();
    const hold = createHold({ duration: 0.1 });
    hold.press();
    hold.step(0.1);
    expect(hold.completed).toBe(true);
    tickSegmentHoldHooks(segment, hold);
    expect(onHold).toHaveBeenCalledWith(1);
    expect(onLook).toHaveBeenCalledWith(1);
    onHold.mockClear();
    onLook.mockClear();
    tickSegmentHoldHooks(segment, hold);
    expect(onHold).not.toHaveBeenCalled();
    expect(onLook).not.toHaveBeenCalled();
  });
});

describe('ensureHold onCancel', () => {
  it('forwards holdCancel on an incomplete release', () => {
    const { segment } = mkHoldSegment();
    const gate: GateAdvanceState = {
      hold: null,
      stroke: null,
      strokeChime: false,
      gateShown: false,
      clickPending: false,
    };
    const hold = ensureHold(gate, 0, [segment], false, vi.fn())!;
    hold.press();
    hold.step(0.05);
    hold.release();
    expect(segment.holdCancel).toBeDefined();
    expect(vi.mocked(segment.holdCancel!)).toHaveBeenCalledTimes(1);
  });
});

describe('tickRunningFrame hold wiring', () => {
  it('does not call hooks after hold completes until the next stage', () => {
    const { segment, hold: onHold, holdLook: onLook } = mkHoldSegment();
    const next: Segment = {
      id: 'next',
      length: 50,
      kind: 'stage',
      enter: vi.fn(),
      scrub: vi.fn(),
      update: vi.fn(),
      teardown: vi.fn(),
    };
    const scroll = createScroll();
    const timeline = createTimeline([segment, next], { narrow: false });
    const gate: GateAdvanceState = {
      hold: null,
      stroke: null,
      strokeChime: false,
      gateShown: true,
      clickPending: false,
    };
    scroll.clamp(0, 100);
    scroll.scrollBy(99);
    timeline.setPosition(scroll.position);

    const advance = vi.fn();
    const hold = ensureHold(gate, 0, [segment, next], false, advance)!;
    hold.press();
    for (let i = 0; i < 20; i += 1) {
      hold.step(1 / 60);
      tickSegmentHoldHooks(segment, hold);
    }
    expect(hold.completed).toBe(true);
    onHold.mockClear();
    onLook.mockClear();

    tickRunningFrame({
      scroll,
      timeline,
      segments: [segment, next],
      gate,
      clampedIndex: 0,
      reducedMotion: true,
      advanceGate: advance,
      dt: 1 / 60,
    });
    expect(onHold).not.toHaveBeenCalled();
    expect(onLook).not.toHaveBeenCalled();

    resetHold(gate);
    const later = mkHoldSegment();
    later.segment.id = 'later';
    ensureHold(gate, 0, [later.segment], false, vi.fn())!.press();
    gate.hold?.step(1 / 60);
    tickSegmentHoldHooks(later.segment, gate.hold!);
    expect(later.hold).toHaveBeenCalled();
  });
});