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

type SharedTexture = {
  promise: Promise<Texture>;
  url: string;
  refs: number;
};

const sharedByUrl = new Map<string, SharedTexture>();
const refDisposeWrapped = new WeakSet<Texture>();

function wrapSharedDispose(texture: Texture, entry: SharedTexture): void {
  if (refDisposeWrapped.has(texture)) return;
  refDisposeWrapped.add(texture);
  const realDispose = texture.dispose.bind(texture);
  texture.dispose = () => {
    entry.refs -= 1;
    if (entry.refs > 0) return;
    realDispose();
    sharedByUrl.delete(entry.url);
    refDisposeWrapped.delete(texture);
  };
}

function acquireTexture(texture: Texture, entry: SharedTexture): Texture {
  wrapSharedDispose(texture, entry);
  entry.refs += 1;
  return texture;
}

function loadTextureOnce(
  url: string,
  options: LoadTextureOptions,
  hooks: TextureLoaderHooks,
): Promise<Texture> {
  const { loading, group = DEFAULT_LOADING_GROUP, renderer, uploadQueue } = options;
  const loadImage = hooks.loadImage ?? ((u) => textureLoader.loadAsync(u));

  loading.register(url, { group });
  loading.progress(url, 0);

  return (async () => {
    try {
      const texture = await loadImage(url);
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

async function waitWithCallerSignal(
  promise: Promise<Texture>,
  signal: AbortSignal | undefined,
): Promise<Texture> {
  if (!signal) return promise;
  if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
  return new Promise<Texture>((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (texture) => {
        signal.removeEventListener('abort', onAbort);
        resolve(texture);
      },
      (error) => {
        signal.removeEventListener('abort', onAbort);
        reject(error);
      },
    );
  });
}

export async function loadTexture(
  id: AssetTextureId,
  options: LoadTextureOptions,
  hooks: TextureLoaderHooks = {},
): Promise<Texture> {
  const url = assetTextureUrl(id);
  let entry = sharedByUrl.get(url);
  if (!entry) {
    const promise = loadTextureOnce(url, options, hooks).catch((error) => {
      sharedByUrl.delete(url);
      throw error;
    });
    entry = { promise, url, refs: 0 };
    sharedByUrl.set(url, entry);
  }
  const texture = await waitWithCallerSignal(entry.promise, options.signal);
  return acquireTexture(texture, entry);
}

export function resetTextureLoaderCacheForTests(): void {
  sharedByUrl.clear();
}