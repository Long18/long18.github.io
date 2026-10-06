import { describe, expect, it } from 'vitest';

import { Experience } from '../../../src/engine/core/experience';
import { timelineLength } from '../../../src/engine/core/segments';
import { easeToward, Scroll } from '../../../src/engine/core/scroll';

describe('scroll', () => {
  it('eases toward the target and then stops', () => {
    expect(easeToward(0, 100, 1000 / 60)).toBeCloseTo(7.5, 5);
    const scroll = new Scroll(100, 0);
    scroll.scrollBy(40);
    expect(scroll.step(1000 / 60)).toBe(true);
    expect(scroll.position).toBeGreaterThan(0);
    expect(scroll.position).toBeLessThan(40);
  });

  it('clamps the target to the timeline', () => {
    const scroll = new Scroll(10, 0);
    scroll.scrollBy(50);
    expect(scroll.target).toBe(10);
    scroll.scrollBy(-50);
    expect(scroll.target).toBe(0);
  });
});

describe('experience snapshot', () => {
  it('starts on stage 1 with sound on and the hint hidden', () => {
    const experience = new Experience();
    const snapshot = experience.snapshot();
    expect(snapshot.stageId).toBe('1');
    expect(snapshot.stageIndex).toBe(0);
    expect(snapshot.localProgress).toBe(0);
    expect(snapshot.totalProgress).toBe(0);
    expect(snapshot.soundOn).toBe(true);
    expect(snapshot.sceneTone).toBe('light');
    expect(snapshot.hint).toBeNull();
    expect(snapshot.gate).toBeNull();
    expect(timelineLength()).toBe(900);
  });

  it('shows the scroll hint after the first idle wait', () => {
    const experience = new Experience();
    expect(experience.step(1499)).toBe(false);
    expect(experience.step(1)).toBe(true);
    expect(experience.snapshot().hint).toBe('scroll');
  });

  it('jumps to a later empty stage', () => {
    const experience = new Experience();
    experience.apply({ type: 'jumpTo', stageId: '3' });
    const snapshot = experience.snapshot();
    expect(snapshot.stageId).toBe('3');
    expect(snapshot.sceneTone).toBe('dark');
  });

  it('toggles sound without touching the scroll', () => {
    const experience = new Experience();
    experience.apply({ type: 'setSound', on: false });
    expect(experience.snapshot().soundOn).toBe(false);
    expect(experience.snapshot().stageId).toBe('1');
  });
});
