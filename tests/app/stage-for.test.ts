import { describe, expect, it } from 'vitest';

import { stageFor } from '../../src/app/stage-for';

describe('stageFor', () => {
  it('shows press-start at t=0 while loading or at the gate', () => {
    expect(stageFor({ phase: 'loading', stageId: '2', localProgress: 0.7 })).toEqual({ id: 'press-start', t: 0 });
    expect(stageFor({ phase: 'gate', stageId: '1', localProgress: 0.4 })).toEqual({ id: 'press-start', t: 0 });
  });

  it('maps content stage ids to views', () => {
    expect(stageFor({ phase: 'running', stageId: '3', localProgress: 0.5 })).toEqual({ id: 'stack', t: 0.5 });
  });
});
