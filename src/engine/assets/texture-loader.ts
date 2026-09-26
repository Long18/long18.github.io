import type { Texture, WebGLRenderer } from 'three';
import { SRGBColorSpace, TextureLoader } from 'three';

import type { LoadingState } from '../core/loading/loading-state';
import type { LoadingGroup } from '../core/loading/loading-types';
import { DEFAULT_LOADING_GROUP } from '../core/loading/loading-types';
import { assetTextureUrl, type AssetTextureId } from './asset-urls';
import type { UploadQueue } from './upload-queue';

export type LoadTextureOptions = {
  loading: LoadingState;
  group?: LoadingGroup;
  signal?: AbortSignal;
  renderer?: WebGLRenderer;
  uploadQueue?: UploadQueue;
};

export type TextureLoaderHooks = {
  loadImage?: (url: string) => Promise<Texture>;
};

const textureLoader = new TextureLoader();

function queueUpload(
  texture: Texture,
  renderer: WebGLRenderer | undefined,
  uploadQueue: UploadQueue | undefined,
): void {
  if (!renderer) return;
  const work = () => renderer.initTexture(texture);
  if (uploadQueue) uploadQueue.enqueue(work);
  else work();
}

const cached = new Map<string, Promise<Texture>>();

function loadTextureOnce(
  url: string,
  options: LoadTextureOptions,
  hooks: TextureLoaderHooks,
): Promise<Texture> {
  const { loading, group = DEFAULT_LOADING_GROUP, signal, renderer, uploadQueue } = options;
  const loadImage = hooks.loadImage ?? ((u) => textureLoader.loadAsync(u));

  loading.register(url, { group });
  loading.progress(url, 0);

  return (async () => {
    try {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      const onAbort = () => {
        loading.fail(url);
      };
      signal?.addEventListener('abort', onAbort, { once: true });
      const texture = await loadImage(url);
      signal?.removeEventListener('abort', onAbort);
      if (signal?.aborted) {
        loading.fail(url);
        throw new DOMException('Aborted', 'AbortError');
      }
      texture.colorSpace = SRGBColorSpace;
      queueUpload(texture, renderer, uploadQueue);
      loading.done(url);
      return texture;
    } catch (error) {
      loading.fail(url);
      throw error;
    }
  })();
}

export async function loadTexture(
  id: AssetTextureId,
  options: LoadTextureOptions,
  hooks: TextureLoaderHooks = {},
): Promise<Texture> {
  const url = assetTextureUrl(id);
  let inflight = cached.get(url);
  if (!inflight) {
    inflight = loadTextureOnce(url, options, hooks).catch((error) => {
      cached.delete(url);
      throw error;
    });
    cached.set(url, inflight);
  }
  return inflight;
}

export function resetTextureLoaderCacheForTests(): void {
  cached.clear();
}