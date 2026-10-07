import type { WebGLRenderer } from 'three';

import type { LoadingState } from '../core/loading/loading-state';
import { stageGroupId } from '../core/loading/loading-types';
import type { AssetModelId, AssetTextureId } from '../assets/asset-urls';
import { loadModel } from '../assets/model-loader';
import { loadTexture } from '../assets/texture-loader';
import { createUploadQueue, type UploadQueue } from '../assets/upload-queue';
import type { StageAssets } from '../stages/stage-context';

function idleScheduler(): Parameters<typeof createUploadQueue>[0] {
  const g = globalThis as typeof globalThis & {
    requestIdleCallback?: (cb: () => void) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (typeof g.requestIdleCallback === 'function' && typeof g.cancelIdleCallback === 'function') {
    return {
      requestIdleCallback: (cb) => g.requestIdleCallback!(cb),
      cancelIdleCallback: (id) => g.cancelIdleCallback!(id),
    };
  }
  return {
    requestIdleCallback: (cb) => setTimeout(cb, 0) as unknown as number,
    cancelIdleCallback: (id) => clearTimeout(id),
  };
}

export function createStageAssets(
  stageId: string,
  loading: LoadingState,
  options: {
    signal?: AbortSignal;
    renderer?: WebGLRenderer;
    uploadQueue?: UploadQueue;
  } = {},
): StageAssets {
  const group = stageGroupId(stageId);
  const base = { loading, group, signal: options.signal };
  const uploadQueue = options.uploadQueue ?? createUploadQueue(idleScheduler());

  return {
    model: (id: AssetModelId) => loadModel(id, base),
    texture: (id: AssetTextureId) =>
      loadTexture(id, {
        ...base,
        renderer: options.renderer,
        uploadQueue,
      }),
  };
}

export type StageAssetBinder = ((
  stageId: string,
  loading: LoadingState,
  signal?: AbortSignal,
) => StageAssets) & {
  dispose: () => void;
};

export function createStageAssetBinder(renderer: WebGLRenderer): StageAssetBinder {
  const uploadQueue = createUploadQueue(idleScheduler());
  const bind = (stageId: string, loading: LoadingState, signal?: AbortSignal) =>
    createStageAssets(stageId, loading, { signal, renderer, uploadQueue });
  bind.dispose = () => uploadQueue.cancel();
  return bind;
}