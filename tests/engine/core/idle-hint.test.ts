import { describe, expect, it } from 'vitest';

import { idleHintKind } from '../../../src/engine/core/experience-hint';
import { SEGMENTS } from '../../../src/engine/core/segments';

const EXPLORE = SEGMENTS.findIndex((segment) => segment.end === 'explore');

describe('idleHintKind', () => {
  it('asks to scroll on a stage that scrolls, once the visitor is still', () => {
    expect(idleHintKind('running', false, 5000, true, 0)).toBe('scroll');
    expect(idleHintKind('running', false, 100, true, 0)).toBeNull();
  });

  it('says nothing on Explore: scrolling there moves nothing, the floor is dragged', () => {
    expect(EXPLORE).toBeGreaterThan(0);
    expect(idleHintKind('running', false, 60_000, true, EXPLORE)).toBeNull();
  });
});
