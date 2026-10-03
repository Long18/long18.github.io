/* eslint-disable @typescript-eslint/ban-ts-comment -- read meshopt GLB from public/ */
// @ts-nocheck
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it, beforeEach, vi } from 'vitest';
import { Group } from 'three';

import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import {
  loadModel,
  resetModelLoaderCacheForTests,
} from '../../../src/engine/assets/model-loader';

describe('model loader', () => {
  beforeEach(() => {
    resetModelLoaderCacheForTests();
  });

  it('parses meshopt-compressed hand glb from disk', async () => {
    if (typeof globalThis.self === 'undefined') {
      Object.defineProperty(globalThis, 'self', { value: globalThis });
    }
    const loading = createLoadingState();
    const file = readFileSync(join(process.cwd(), 'public/models/godot-xr-hand.glb'));
    const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
    const scene = await loadModel(
      'hand',
      { loading, group: 'critical' },
      { loadBuffer: async () => buffer },
    );
    expect(scene).toBeDefined();
    expect(scene.children.length).toBeGreaterThan(0);
  });

  it('fetches once per URL and returns distinct clones', async () => {
    const loading = createLoadingState();
    const fetches: string[] = [];
    let masters = 0;
    const loadBuffer = vi.fn(async (url: string) => {
      fetches.push(url);
      return new ArrayBuffer(8);
    });
    const parseGltf = vi.fn(async () => {
      masters += 1;
      return new Group();
    });
    const cloneScene = vi.fn((scene) => {
      const copy = new Group();
      copy.userData.source = scene;
      return copy;
    });

    const opts = { loading, group: 'critical' as const };
    const hooks = { loadBuffer, parseGltf, cloneScene };
    const [a, b] = await Promise.all([
      loadModel('hand', opts, hooks),
      loadModel('hand', opts, hooks),
    ]);

    expect(fetches).toHaveLength(1);
    expect(parseGltf).toHaveBeenCalledOnce();
    expect(cloneScene).toHaveBeenCalledTimes(2);
    expect(a).not.toBe(b);
    expect(masters).toBe(1);
  });

  it('reports progress to the loading group and completes', async () => {
    const loading = createLoadingState();

    await loadModel(
      'hand',
      { loading, group: 'critical' },
      {
        loadBuffer: async () => new ArrayBuffer(0),
        parseGltf: async () => new Group(),
      },
    );

    expect(loading.groupProgress('critical')).toBe(100);
    expect(loading.snapshot().done).toBe(1);
  });

  it('marks the group failed when aborted', async () => {
    const loading = createLoadingState();
    const controller = new AbortController();
    controller.abort();

    await expect(
      loadModel(
        'hand',
        { loading, group: 'critical', signal: controller.signal },
        {
          loadBuffer: async (_url, _loading, options) => {
            if (options?.signal) throw new DOMException('Aborted', 'AbortError');
            return new ArrayBuffer(0);
          },
          parseGltf: async () => new Group(),
        },
      ),
    ).rejects.toThrow();

    expect(loading.snapshot().failed).toBe(1);
    expect(loading.snapshot().done).toBe(0);
  });
});