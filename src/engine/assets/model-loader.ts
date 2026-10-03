import type { Object3D } from 'three';
import { SkinnedMesh } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneSkinnedRoot } from 'three/examples/jsm/utils/SkeletonUtils.js';

import type { LoadingState } from '../core/loading/loading-state';
import type { LoadingGroup } from '../core/loading/loading-types';
import { DEFAULT_LOADING_GROUP } from '../core/loading/loading-types';
import { assetModelUrl, type AssetModelId } from './asset-urls';
import type { LoadAssetOptions } from './loader';

export type LoadModelOptions = {
  loading: LoadingState;
  group?: LoadingGroup;
  signal?: AbortSignal;
};

type ModelLoadBuffer = (
  url: string,
  loading: LoadingState,
  options?: LoadAssetOptions,
) => Promise<ArrayBuffer>;

export type ModelLoaderHooks = {
  loadBuffer?: ModelLoadBuffer;
  parseGltf?: (buffer: ArrayBuffer, url: string) => Promise<Object3D>;
  cloneScene?: (scene: Object3D) => Object3D;
};

const gltfLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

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

async function fetchModelBuffer(
  url: string,
  loading: LoadingState,
  group: LoadingGroup,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  loading.register(url, { group });
  loading.progress(url, 0);
  const response = await fetch(url, signal ? { signal } : undefined);
  if (!response.ok) {
    loading.fail(url);
    throw new Error(`loadAsset failed: ${response.status} ${url}`);
  }
  loading.progress(url, 0.5);
  return response.arrayBuffer();
}

function loadTemplate(
  url: string,
  options: LoadModelOptions,
  hooks: ModelLoaderHooks,
): Promise<Object3D> {
  const { loading, group = DEFAULT_LOADING_GROUP, signal } = options;
  const parseGltf = hooks.parseGltf ?? defaultParseGltf;
  const loadBuffer = hooks.loadBuffer;

  return (async () => {
    try {
      let buffer: ArrayBuffer;
      if (loadBuffer) {
        loading.register(url, { group });
        loading.progress(url, 0);
        buffer = await loadBuffer(url, loading, { group, signal });
      } else {
        buffer = await fetchModelBuffer(url, loading, group, signal);
      }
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