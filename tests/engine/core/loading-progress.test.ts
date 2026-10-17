import { describe, expect, it } from 'vitest';

import { Experience } from '../../../src/engine/core/experience';
import { BOOT_FONTS, BOOT_STAGE_HOST, BOOT_WORLD } from '../../../src/engine/core/loading/boot-unit-ids';
import { createExperienceBootLoading } from '../../../src/engine/core/loading/experience-boot-loading';
import { DEFAULT_WAIT_CAP } from '../../../src/engine/core/loading/wait-cap';

function finishCritical(exp: Experience): void {
  exp.apply({ type: 'loadDone', id: BOOT_FONTS });
  exp.apply({ type: 'loadDone', id: BOOT_STAGE_HOST });
  exp.apply({ type: 'loadDone', id: BOOT_WORLD });
}

describe('loading progress', () => {
  it('reaches full counter when all critical units complete', () => {
    const exp = new Experience();
    finishCritical(exp);
    for (let i = 0; i < 120; i += 1) exp.step(1000 / 60);
    expect(exp.snapshot().loadProgress).toBeGreaterThanOrEqual(0.99);
  });

  it('opens the gate when the wait cap elapses', () => {
    const exp = new Experience();
    exp.step(DEFAULT_WAIT_CAP.capMs);
    expect(exp.snapshot().phase).toBe('gate');
  });

  it('fast visit tween finishes within 400ms of simulated time', () => {
    const boot = createExperienceBootLoading(true);
    for (const id of [BOOT_FONTS, BOOT_STAGE_HOST, BOOT_WORLD]) boot.done(id);
    let ms = 0;
    let progress = 0;
    while (ms < 400 && progress < 99.5) {
      boot.display.tick(16 / 1000, '1');
      progress = boot.display.loadProgress();
      ms += 16;
    }
    expect(progress).toBeGreaterThanOrEqual(99.5);
    expect(ms).toBeLessThanOrEqual(400);
  });
});