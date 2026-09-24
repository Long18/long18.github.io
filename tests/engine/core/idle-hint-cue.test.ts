import { describe, expect, it } from 'vitest';

import {
  createIdleHintCue,
  DEFAULT_IDLE_HINT_CUE,
} from '../../../src/engine/core/engine/idle-hint-cue';

describe('createIdleHintCue', () => {
  it('stays hidden until firstSettleSec without scroll', () => {
    const cue = createIdleHintCue({
      ...DEFAULT_IDLE_HINT_CUE,
      firstSettleSec: 1.5,
      settleSec: 3,
    });
    cue.tick(0.5, false);
    expect(cue.ready()).toBe(false);
    cue.tick(0.5, false);
    cue.tick(0.4, false);
    expect(cue.ready()).toBe(false);
    cue.tick(0.1, false);
    expect(cue.ready()).toBe(true);
  });

  it('resets still time while the scene moves', () => {
    const cue = createIdleHintCue();
    cue.tick(2, false);
    cue.tick(0, true);
    expect(cue.ready()).toBe(false);
    cue.tick(3, false);
    expect(cue.ready()).toBe(true);
  });

  it('uses settleSec after the visitor has scrolled', () => {
    const cue = createIdleHintCue({
      ...DEFAULT_IDLE_HINT_CUE,
      firstSettleSec: 0.1,
      settleSec: 3,
    });
    cue.tick(0.2, true);
    cue.tick(2.9, false);
    expect(cue.ready()).toBe(false);
    cue.tick(0.1, false);
    expect(cue.ready()).toBe(true);
  });
});