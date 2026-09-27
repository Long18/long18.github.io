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

  it('rejects an aborted caller without failing the shared load for others', async () => {
    const loading = createLoadingState();
    let resolveLoad!: (texture: Texture) => void;
    const loadImage = vi.fn(
      () =>
        new Promise<Texture>((resolve) => {
          resolveLoad = resolve;
        }),
    );
    const opts = { loading, group: 'critical' as const };
    const hooks = { loadImage };
    const early = new AbortController();
    const late = loadTexture('town-map', { ...opts, signal: early.signal }, hooks);
    const waiter = loadTexture('town-map', opts, hooks);

    early.abort();
    await expect(late).rejects.toMatchObject({ name: 'AbortError' });

    const texture = new Texture();
    resolveLoad(texture);
    const shared = await waiter;
    expect(shared).toBe(texture);
    expect(loadImage).toHaveBeenCalledOnce();
  });

  it('survives one release when two stages share a texture', async () => {
    const loading = createLoadingState();
    const texture = new Texture();
    const gpuDispose = vi.fn();
    texture.dispose = gpuDispose as unknown as typeof texture.dispose;
    const hooks = { loadImage: async () => texture };
    const opts = { loading, group: 'critical' as const };

    const [a, b] = await Promise.all([
      loadTexture('town-map', opts, hooks),
      loadTexture('town-map', opts, hooks),
    ]);
    expect(a).toBe(b);

    a.dispose();
    expect(gpuDispose).not.toHaveBeenCalled();
    b.dispose();
    expect(gpuDispose).toHaveBeenCalledOnce();
  });
});