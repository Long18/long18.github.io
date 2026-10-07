import type { LoadingState } from '../core/loading/loading-state';
import type { LoadingGroup } from '../core/loading/loading-types';
import { DEFAULT_LOADING_GROUP } from '../core/loading/loading-types';

export type LoadAssetOptions = {
  group?: LoadingGroup;
  signal?: AbortSignal;
};

export async function loadAsset(
  url: string,
  loading: LoadingState,
  options: LoadAssetOptions = {},
): Promise<ArrayBuffer> {
  const group = options.group ?? DEFAULT_LOADING_GROUP;
  const signal = options.signal;

  loading.register(url, { group });
  loading.progress(url, 0);

  const response = await fetch(url, signal ? { signal } : undefined);

  if (!response.ok) {
    loading.fail(url);
    throw new Error(`loadAsset failed: ${response.status} ${url}`);
  }

  loading.progress(url, 0.5);
  const buffer = await response.arrayBuffer();
  loading.done(url);
  return buffer;
}