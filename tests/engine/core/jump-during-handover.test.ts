import { describe, expect, it } from 'vitest';

import { STAGES } from '../../../src/content/stages';
import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import { toSegment } from '../../../src/engine/stages/empty-stage';

describe('jump requested during a hand-over', () => {
  it('runs once the hand-over finishes instead of being dropped', () => {
    const loading = createLoadingState();
    loading.register('boot');
    loading.done('boot');
    const engine = createEngine({ segments: STAGES.map(toSegment), narrow: false, reducedMotion: false, loading });
    for (let i = 0; i < 10; i += 1) engine.step(1 / 60);
    engine.dispatch({ type: 'holdStart' });
    for (let i = 0; i < 600 && engine.getSnapshot().stageId !== 'player'; i += 1) engine.step(1 / 60);
    engine.dispatch({ type: 'holdEnd' });
    expect(engine.getSnapshot().handover).not.toBeNull();

    engine.dispatch({ type: 'jumpTo', stageId: 'explore' });
    for (let i = 0; i < 600; i += 1) engine.step(1 / 60);

    expect(engine.getSnapshot().stageId).toBe('explore');
  });
});
