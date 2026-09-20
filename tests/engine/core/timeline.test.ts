import { describe, expect, it, vi } from 'vitest';

import { createTimeline, type Segment } from '../../../src/engine/core/timeline/timeline';

function spySegment(id: string, length: number, kind: 'stage' | 'gate' = 'stage') {
  const enter = vi.fn();
  const scrub = vi.fn();
  const update = vi.fn();
  const teardown = vi.fn();

  const segment: Segment = { id, length, kind, enter, scrub, update, teardown };

  return { segment, enter, scrub, update, teardown };
}

describe('createTimeline', () => {
  it('computes bounds that span segment lengths', () => {
    const timeline = createTimeline(
      [spySegment('a', 100), spySegment('b', 50), spySegment('c', 25)].map((s) => s.segment),
      { narrow: false },
    );

    expect(timeline.bounds()).toEqual([
      { start: 0, end: 100 },
      { start: 100, end: 150 },
      { start: 150, end: 175 },
    ]);
  });

  it('scales lengths by 0.7 when narrow', () => {
    const timeline = createTimeline(
      [spySegment('a', 100), spySegment('b', 50)].map((s) => s.segment),
      { narrow: true },
    );

    expect(timeline.bounds()).toEqual([
      { start: 0, end: 70 },
      { start: 70, end: 105 },
    ]);
  });

  it('recomputes bounds on resize', () => {
    const timeline = createTimeline([spySegment('a', 100).segment], { narrow: false });
    timeline.resize(true);
    expect(timeline.bounds()).toEqual([{ start: 0, end: 70 }]);
  });

  it('locates index and local progress within 0 and 1', () => {
    const timeline = createTimeline(
      [spySegment('a', 100), spySegment('b', 100)].map((s) => s.segment),
      { narrow: false },
    );

    expect(timeline.locate(0)).toEqual({ index: 0, local: 0 });
    expect(timeline.locate(50)).toEqual({ index: 0, local: 0.5 });
    expect(timeline.locate(100)).toEqual({ index: 1, local: 0 });
    expect(timeline.locate(150)).toEqual({ index: 1, local: 0.5 });
    expect(timeline.locate(200)).toEqual({ index: 1, local: 1 });
  });

  it('enters the active segment and scrubs when position moves', () => {
    const a = spySegment('a', 100);
    const b = spySegment('b', 100);
    const timeline = createTimeline([a.segment, b.segment], { narrow: false });

    timeline.setPosition(25);
    expect(a.enter).toHaveBeenCalledTimes(1);
    expect(a.scrub).toHaveBeenCalledWith(0.25);
    expect(b.enter).not.toHaveBeenCalled();

    timeline.setPosition(25);
    expect(a.scrub).toHaveBeenCalledTimes(1);

    timeline.setPosition(50);
    expect(a.scrub).toHaveBeenCalledWith(0.5);
    expect(a.teardown).not.toHaveBeenCalled();
  });

  it('tears down the old segment and enters the new one when the index changes', () => {
    const a = spySegment('a', 100);
    const b = spySegment('b', 100);
    const timeline = createTimeline([a.segment, b.segment], { narrow: false });

    timeline.setPosition(10);
    timeline.setPosition(110);

    expect(a.teardown).toHaveBeenCalledTimes(1);
    expect(b.enter).toHaveBeenCalledTimes(1);
    expect(b.scrub).toHaveBeenCalledWith(0.1);
  });

  it('forwards update to the active segment only', () => {
    const a = spySegment('a', 100);
    const b = spySegment('b', 100);
    const timeline = createTimeline([a.segment, b.segment], { narrow: false });

    timeline.setPosition(10);
    timeline.update(0.016, 1.2);
    expect(a.update).toHaveBeenCalledWith(0.016, 1.2);
    expect(b.update).not.toHaveBeenCalled();

    timeline.setPosition(120);
    timeline.update(0.008, 0.4);
    expect(b.update).toHaveBeenCalledWith(0.008, 0.4);
  });
});