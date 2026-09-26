import { describe, expect, it, beforeEach, vi } from 'vitest';
import { SRGBColorSpace, Texture } from 'three';

import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import { createUploadQueue } from '../../../src/engine/assets/upload-queue';
import {
  loadTexture,
  resetTextureLoaderCacheForTests,
} from '../../../src/engine/assets/texture-loader';

describe('texture loader', () => {
  beforeEach(() => {
    resetTextureLoaderCacheForTests();
  });

  it('caches one load per URL across callers', async () => {
    const loading = createLoadingState();
    const loads: string[] = [];
    const loadImage = vi.fn(async (url: string) => {
      loads.push(url);
      const texture = new Texture();
      texture.colorSpace = SRGBColorSpace;
      return texture;
    });

    const opts = { loading, group: 'critical' as const };
    const hooks = { loadImage };
    const [a, b] = await Promise.all([
      loadTexture('s1-sky', opts, hooks),
      loadTexture('s1-sky', opts, hooks),
    ]);

    expect(loads).toHaveLength(1);
    expect(a).toBe(b);
    expect(a.colorSpace).toBe(SRGBColorSpace);
  });

  it('uploads via the queue before use when a renderer is given', async () => {
    const loading = createLoadingState();
    const runs: Array<() => void> = [];
    const queue = createUploadQueue({
      requestIdleCallback: (cb) => {
        runs.push(cb);
        return runs.length;
      },
      cancelIdleCallback: vi.fn(),
    });
    const initTexture = vi.fn();
    const renderer = { initTexture } as never;

    const texturePromise = loadTexture(
      'town-map',
      { loading, group: 'critical', renderer, uploadQueue: queue },
      {
        loadImage: async () => {
          const texture = new Texture();
          return texture;
        },
      },
    );

    const texture = await texturePromise;
    expect(texture.colorSpace).toBe(SRGBColorSpace);
    expect(initTexture).not.toHaveBeenCalled();
    expect(queue.pending()).toBe(1);
    runs[0]!();
    expect(initTexture).toHaveBeenCalledWith(texture);
  });

  it('fails the group on abort', async () => {
    const loading = createLoadingState();
    const controller = new AbortController();
    controller.abort();

    await expect(
      loadTexture(
        's1-sky',
        { loading, group: 'critical', signal: controller.signal },
        { loadImage: async () => new Texture() },
      ),
    ).rejects.toThrow();

    expect(loading.snapshot().failed).toBe(1);
  });
});