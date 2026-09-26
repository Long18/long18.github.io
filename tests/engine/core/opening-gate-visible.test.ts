import { describe, expect, it } from 'vitest';

import { STAGES } from '../../../src/content/stages';
import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import { toSegment } from '../../../src/engine/stages/empty-stage';

function readyEngine() {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return createEngine({ segments: STAGES.map(toSegment), narrow: false, reducedMotion: true, loading });
}

describe('opening gate', () => {
  it('shows its hold control as soon as loading is done, without scrolling', () => {
    const engine = readyEngine();
    for (let i = 0; i < 10; i += 1) engine.step(1 / 60);
    const snap = engine.getSnapshot();
    expect(snap.phase).toBe('gate');
    expect(snap.gate?.shown).toBe(true);
  });
});
