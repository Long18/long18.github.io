import { describe, expect, it } from 'vitest';

import { createLoadingState } from '../../../src/engine/core/loading/loading-state';

describe('createLoadingState', () => {
  it('starts empty', () => {
    const loading = createLoadingState();
    expect(loading.snapshot()).toEqual({
      total: 0,
      done: 0,
      failed: 0,
      percent: 0,
    });
  });

  it('counts register and idempotent register', () => {
    const loading = createLoadingState();
    loading.register('a');
    loading.register('a');
    loading.register('b');
    expect(loading.snapshot().total).toBe(2);
  });

  it('tracks done and idempotent done', () => {
    const loading = createLoadingState();
    loading.register('a');
    loading.done('a');
    loading.done('a');
    expect(loading.snapshot()).toMatchObject({ done: 1, percent: 100 });
  });

  it('tracks fail and idempotent fail', () => {
    const loading = createLoadingState();
    loading.register('a');
    loading.fail('a');
    loading.fail('a');
    expect(loading.snapshot()).toMatchObject({ failed: 1, percent: 100 });
  });

  it('does not flip terminal states', () => {
    const loading = createLoadingState();
    loading.register('a');
    loading.done('a');
    loading.fail('a');
    loading.progress('a', 0.5);
    expect(loading.snapshot()).toMatchObject({ done: 1, failed: 0, percent: 100 });
  });

  it('clamps progress input', () => {
    const loading = createLoadingState();
    loading.register('a');
    loading.register('b');
    loading.progress('a', -1);
    loading.progress('b', 2);
    expect(loading.snapshot().percent).toBe(50);
  });

  it('blends in-flight progress', () => {
    const loading = createLoadingState();
    loading.register('a');
    loading.register('b');
    loading.progress('a', 0.5);
    loading.done('b');
    expect(loading.snapshot().percent).toBe(75);
  });

  it('ignores progress for unknown ids', () => {
    const loading = createLoadingState();
    loading.progress('missing', 1);
    expect(loading.snapshot().total).toBe(0);
  });
});