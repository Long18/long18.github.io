import { describe, expect, it } from 'vitest';

import { STAGES } from '../../src/content/stages';
import { planVisitResume } from '../../src/session/visit-resume-plan';
import type { VisitMemory } from '../../src/session/visit-memory';

const stageIds = STAGES.map((s) => s.id);

describe('visit resume plan', () => {
  it('returns null when nothing is remembered', () => {
    expect(planVisitResume(null, stageIds)).toBeNull();
  });

  it('returns null for unknown stages and the opening gate only', () => {
    const memory: VisitMemory = { lastStage: 'nope', muted: false };
    expect(planVisitResume(memory, stageIds)).toBeNull();
    expect(
      planVisitResume({ lastStage: 'press-start', muted: false }, stageIds),
    ).toBeNull();
  });

  it('maps remembered mute to setSound intent', () => {
    expect(
      planVisitResume({ lastStage: 'player', muted: true }, stageIds),
    ).toEqual({ stageId: 'player', soundOn: false });
    expect(
      planVisitResume({ lastStage: 'explore', muted: false }, stageIds),
    ).toEqual({ stageId: 'explore', soundOn: true });
  });
});