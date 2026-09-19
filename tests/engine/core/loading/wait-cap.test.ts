import { describe, expect, it } from 'vitest';

import { createLoadingState } from '../../../../src/engine/core/loading/loading-state';
import { stageGroupId } from '../../../../src/engine/core/loading/loading-types';
import { evaluateWaitCap } from '../../../../src/engine/core/loading/wait-cap';

describe('wait cap', () => {
  it('opens when critical group finishes', () => {
    const loading = createLoadingState();
    loading.register('boot');
    loading.done('boot');
    const result = evaluateWaitCap(0, loading, ['player'], { capMs: 8000 });
    expect(result.open).toBe(true);
    expect(result.pinnedHintStages).toEqual([]);
  });

  it('opens after capMs even if critical is pending', () => {
    const loading = createLoadingState();
    loading.register('boot');
    const result = evaluateWaitCap(8000, loading, ['player'], { capMs: 8000 });
    expect(result.open).toBe(true);
  });

  it('lists stages that are not stageReady', () => {
    const loading = createLoadingState();
    loading.register('boot');
    loading.done('boot');
    loading.register('p', { group: stageGroupId('player') });
    loading.register('s', { group: stageGroupId('stack') });
    loading.done('p');
    const result = evaluateWaitCap(0, loading, ['player', 'stack'], {
      capMs: 8000,
    });
    expect(result.pinnedHintStages).toEqual(['stack']);
  });
});