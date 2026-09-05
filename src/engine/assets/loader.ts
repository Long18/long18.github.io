import type { LoadingState } from '../core/loading/loading-state';

export async function loadAsset(
  url: string,
  loading: LoadingState,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  loading.register(url);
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