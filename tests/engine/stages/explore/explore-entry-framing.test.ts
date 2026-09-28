import { describe, expect, it } from 'vitest';

import { exploreConfigBase } from '../../../../src/engine/stages/explore/explore-config';
import { stage4HandoffFramingMul } from '../../../../src/engine/stages/explore/explore-entry-framing';
import { EXPLORE_MAP } from '../../../../src/engine/stages/explore/explore-map-constants';

const MAP_ASPECT = 16 / 9;
const VIEWPORT_ASPECTS = [16 / 9, 9 / 19.5] as const;

function scrubFramingScale(progress: number): number {
  const { from, to } = exploreConfigBase.beats.framing;
  const eased = progress <= from ? 0 : progress >= to ? 1 : (progress - from) / (to - from);
  const fromScale = exploreConfigBase.map.fromStage4Framing;
  return fromScale + (1 - fromScale) * eased;
}

describe('explore entry framing', () => {
  it.each(VIEWPORT_ASPECTS)('handoff eases to 1 over 2.4 s at aspect %s', (viewportAspect) => {
    const atStart = stage4HandoffFramingMul(
      MAP_ASPECT,
      viewportAspect,
      EXPLORE_MAP.viewHalfHeight,
      0,
      false,
    );
    const mid = stage4HandoffFramingMul(
      MAP_ASPECT,
      viewportAspect,
      EXPLORE_MAP.viewHalfHeight,
      1.2,
      false,
    );
    const atEnd = stage4HandoffFramingMul(
      MAP_ASPECT,
      viewportAspect,
      EXPLORE_MAP.viewHalfHeight,
      EXPLORE_MAP.entryFramingS,
      false,
    );

    expect(atStart).toBeLessThan(1);
    expect(mid).toBeGreaterThan(atStart);
    expect(mid).toBeLessThan(1);
    expect(atEnd).toBe(1);
  });

  it.each(VIEWPORT_ASPECTS)('starts at the Stage 4 share at aspect %s', (viewportAspect) => {
    const atStart = stage4HandoffFramingMul(
      MAP_ASPECT,
      viewportAspect,
      EXPLORE_MAP.viewHalfHeight,
      0,
      false,
    );
    const expected =
      1 / (exploreConfigBase.map.fromStage4Framing * Math.max(viewportAspect / MAP_ASPECT, 1));
    expect(atStart).toBeCloseTo(Math.min(1, expected), 4);
  });

  it('scrub map scale starts at Stage 4 zoom and eases to 1 by 2.4 s', () => {
    expect(scrubFramingScale(0)).toBeCloseTo(exploreConfigBase.map.fromStage4Framing, 5);
  });

  it('scrub framing reaches 1 at the 2.4 s beat', () => {
    const { from, to } = exploreConfigBase.beats.framing;
    expect(scrubFramingScale(from)).toBeCloseTo(exploreConfigBase.map.fromStage4Framing, 5);
    expect(scrubFramingScale(to)).toBe(1);
  });
});