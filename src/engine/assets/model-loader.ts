import type { Object3D } from 'three';
import { SkinnedMesh } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinnedRoot } from 'three/examples/jsm/utils/SkeletonUtils.js';

import type { LoadingState } from '../core/loading/loading-state';
import type { LoadingGroup } from '../core/loading/loading-types';
import { DEFAULT_LOADING_GROUP } from '../core/loading/loading-types';
import { assetModelUrl, type AssetModelId } from './asset-urls';
import { loadAsset } from './loader';

export type LoadModelOptions = {
  loading: LoadingState;
  group?: LoadingGroup;
  signal?: AbortSignal;
};

export type ModelLoaderHooks = {
  loadBuffer?: typeof loadAsset;
  parseGltf?: (buffer: ArrayBuffer, url: string) => Promise<Object3D>;
  cloneScene?: (scene: Object3D) => Object3D;
};

const gltfLoader = new GLTFLoader();

function sceneHasSkinnedMesh(root: Object3D): boolean {
  let found = false;
  root.traverse((node) => {
    if (node instanceof SkinnedMesh) found = true;
  });
  return found;
}

export function cloneModelScene(scene: Object3D): Object3D {
  return sceneHasSkinnedMesh(scene) ? cloneSkinnedRoot(scene) : scene.clone(true);
}

async function defaultParseGltf(buffer: ArrayBuffer, url: string): Promise<Object3D> {
  const gltf = await gltfLoader.parseAsync(buffer, url);
  return gltf.scene;
}

const templates = new Map<string, Promise<Object3D>>();

function loadTemplate(
  url: string,
  options: LoadModelOptions,
  hooks: ModelLoaderHooks,
): Promise<Object3D> {
  const { loading, group = DEFAULT_LOADING_GROUP, signal } = options;
  const loadBuffer = hooks.loadBuffer ?? loadAsset;
  const parseGltf = hooks.parseGltf ?? defaultParseGltf;

  loading.register(url, { group });
  loading.progress(url, 0);

  return (async () => {
    try {
      const buffer = await loadBuffer(url, loading, { group, signal });
      loading.progress(url, 0.85);
      const scene = await parseGltf(buffer, url);
      loading.done(url);
      return scene;
    } catch (error) {
      loading.fail(url);
      throw error;
    }
  })();
}

export async function loadModel(
  id: AssetModelId,
  options: LoadModelOptions,
  hooks: ModelLoaderHooks = {},
): Promise<Object3D> {
  const url = assetModelUrl(id);
  let inflight = templates.get(url);
  if (!inflight) {
    inflight = loadTemplate(url, options, hooks).catch((error) => {
      templates.delete(url);
      throw error;
    });
    templates.set(url, inflight);
  }
  const master = await inflight;
  const cloneScene = hooks.cloneScene ?? cloneModelScene;
  return cloneScene(master);
}

export function resetModelLoaderCacheForTests(): void {
  templates.clear();
}