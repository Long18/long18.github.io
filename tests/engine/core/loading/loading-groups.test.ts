import { describe, expect, it } from 'vitest';

import { createLoadingState } from '../../../../src/engine/core/loading/loading-state';
import { lateGroupId, stageGroupId } from '../../../../src/engine/core/loading/loading-types';

describe('loading groups', () => {
  it('defaults new ids to critical weight 1', () => {
    const loading = createLoadingState();
    loading.register('a');
    expect(loading.groupProgress('critical')).toBe(0);
    expect(loading.weightedProgress()).toBe(0);
  });

  it('tracks groupProgress per group', () => {
    const loading = createLoadingState();
    loading.register('c1', { group: 'critical' });
    loading.register('s1', { group: stageGroupId('player'), weight: 2 });
    loading.done('c1');
    expect(loading.groupProgress('critical')).toBe(100);
    expect(loading.groupProgress(stageGroupId('player'))).toBe(0);
    expect(loading.weightedProgress()).toBeCloseTo((100 + 0) / 3, 5);
  });

  it('stageReady ignores late group', () => {
    const loading = createLoadingState();
    loading.register('stage', { group: stageGroupId('player') });
    loading.register('late', { group: lateGroupId('player') });
    loading.done('stage');
    expect(loading.stageReady('player')).toBe(true);
    loading.register('late2', { group: lateGroupId('player') });
    expect(loading.stageReady('player')).toBe(true);
  });

  it('stageReady false until stage group completes', () => {
    const loading = createLoadingState();
    loading.register('a', { group: stageGroupId('stack') });
    loading.progress('a', 0.5);
    expect(loading.stageReady('stack')).toBe(false);
    loading.done('a');
    expect(loading.stageReady('stack')).toBe(true);
  });

  it('empty stage group is ready', () => {
    const loading = createLoadingState();
    expect(loading.stageReady('missing')).toBe(true);
  });
});