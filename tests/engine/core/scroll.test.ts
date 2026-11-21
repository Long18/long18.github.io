import { describe, expect, it } from 'vitest';

import { Experience } from '../../../src/engine/core/experience';
import { timelineLength } from '../../../src/engine/core/segments';
import { easeToward, Scroll, snapEpsilonVh } from '../../../src/engine/core/scroll';
import { BOOT_FONTS, BOOT_WORLD } from '../../../src/engine/core/loading/boot-unit-ids';

/** The loader counts real work: the three critical boot units, not a timer. */
function finishCritical(experience: Experience): void {
  experience.apply({ type: 'loadDone', id: BOOT_FONTS });
  experience.apply({ type: 'sceneReady' });
  experience.apply({ type: 'loadDone', id: BOOT_WORLD });
}

describe('scroll', () => {
  it('eases toward the target and then stops', () => {
    expect(easeToward(0, 100, 1000 / 60, 1080)).toBeCloseTo(7.5, 5);
    expect(snapEpsilonVh(1080)).toBeCloseTo(0.5 / 1080, 8);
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
    expect(snapshot.tier).toBe('high');
    expect(new Experience('low').snapshot().tier).toBe('low');
    expect(timelineLength()).toBe(1118); // Zero's lengths: 175 + 250 + 325 + 368
    expect(timelineLength(true)).toBeCloseTo(782.6, 5);
  });

  it('holds the loader at zero until the scene is ready', () => {
    const experience = new Experience('high', true);
    experience.step(5000);
    expect(experience.snapshot().phase).toBe('loading');
    expect(experience.snapshot().loadProgress).toBe(0);
    finishCritical(experience);
    experience.step(1000);
    expect(experience.snapshot().phase).toBe('loading');
    experience.step(200);
    expect(experience.snapshot().phase).toBe('gate');
    expect(experience.snapshot().loadProgress).toBe(1);
  });

  it('opens through the loader and the gate before the idle hint', () => {
    const experience = new Experience();
    expect(experience.snapshot().phase).toBe('loading');
    finishCritical(experience);
    experience.step(1000);
    expect(experience.snapshot().phase).toBe('loading');
    experience.step(200);
    expect(experience.snapshot().phase).toBe('gate');
    expect(experience.snapshot().gate?.shown).toBe(true);
    experience.apply({ type: 'holdStart' });
    experience.step(1500);
    expect(experience.snapshot().phase).toBe('running');
    expect(experience.snapshot().gate).toBeNull();
    expect(experience.step(1499)).toBe(false);
    expect(experience.step(1)).toBe(true);
    expect(experience.snapshot().hint).toBe('scroll');
  });

  it('jumps to a later empty stage', () => {
    const experience = new Experience();
    experience.apply({ type: 'jumpTo', stageId: '3' });
    const snapshot = experience.snapshot();
    expect(snapshot.stageId).toBe('3');
    expect(snapshot.sceneTone).toBe('dark'); // the money beat is dark green
  });

  it('opens the gate when the drawn circle closes', () => {
    const experience = new Experience('high', true);
    finishCritical(experience);
    experience.step(1200);
    expect(experience.snapshot().phase).toBe('gate');
    const steps = 36;
    for (let i = 0; i <= steps; i += 1) {
      const angle = (i / steps) * Math.PI * 2;
      experience.apply({
        type: 'strokeSample',
        x: Math.cos(angle) * 0.2,
        y: Math.sin(angle) * 0.2,
        t: i * 16,
      });
    }
    expect(experience.snapshot().phase).toBe('running');
  });

  it('toggles sound without touching the scroll', () => {
    const experience = new Experience();
    experience.apply({ type: 'setSound', on: false });
    expect(experience.snapshot().soundOn).toBe(false);
    expect(experience.snapshot().stageId).toBe('1');
  });
});
