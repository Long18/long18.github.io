import { describe, expect, it, vi } from 'vitest';

import {
  createContextRecovery,
  isWebglContextLost,
  WEBGL_CONTEXT_LOST,
} from '../../../src/engine/render/context-recovery';

function mockDocument(): Document {
  const documentElement = {
    dataset: {} as DOMStringMap,
    dispatchEvent: vi.fn(),
  };
  return { documentElement } as unknown as Document;
}

describe('context-recovery', () => {
  it('marks paused and dataset on context lost', () => {
    const doc = mockDocument();
    const recovery = createContextRecovery(doc);

    recovery.onContextLost();

    expect(recovery.paused()).toBe(true);
    expect(isWebglContextLost(doc)).toBe(true);
    expect(doc.documentElement.dataset.webgl).toBe(WEBGL_CONTEXT_LOST);
  });

  it('rebuilds once on restore then resumes', async () => {
    const doc = mockDocument();
    const recovery = createContextRecovery(doc);
    recovery.onContextLost();

    const disposeCurrent = vi.fn();
    const build = vi.fn(async () => {});

    await recovery.onContextRestored(async () => {
      disposeCurrent();
      await build();
    });

    expect(disposeCurrent).toHaveBeenCalledTimes(1);
    expect(build).toHaveBeenCalledTimes(1);
    expect(recovery.paused()).toBe(false);
    expect(isWebglContextLost(doc)).toBe(false);
  });

  it('skips duplicate restores while a rebuild is pending', async () => {
    const recovery = createContextRecovery();
    recovery.onContextLost();
    let resolves!: () => void;
    const hang = new Promise<void>((resolve) => {
      resolves = resolve;
    });
    const build = vi.fn(async () => {
      await hang;
    });

    const first = recovery.onContextRestored(build);
    const second = recovery.onContextRestored(build);
    resolves();
    await first;
    await second;

    expect(build).toHaveBeenCalledTimes(1);
  });
});