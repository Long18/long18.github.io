import { createLoadingState } from '../core/loading/loading-state';
import { createSceneDirector, type SceneDirector, type SceneDirectorOptions } from './scene-director';

export const WEBGL_CONTEXT_DATASET = 'webgl';
export const WEBGL_CONTEXT_LOST = 'lost';
export const WEBGL_CONTEXT_EVENT = 'portfolio:webgl-context';

function resolveDocument(doc?: Document): Document | undefined {
  if (doc) return doc;
  if (typeof document === 'undefined') return undefined;
  return document;
}

export function isWebglContextLost(doc?: Document): boolean {
  const root = resolveDocument(doc);
  if (!root) return false;
  return root.documentElement.dataset[WEBGL_CONTEXT_DATASET] === WEBGL_CONTEXT_LOST;
}

export function syncWebglContextDataset(lost: boolean, doc?: Document): void {
  const root = resolveDocument(doc);
  if (!root) return;
  if (lost) {
    root.documentElement.dataset[WEBGL_CONTEXT_DATASET] = WEBGL_CONTEXT_LOST;
  } else {
    delete root.documentElement.dataset[WEBGL_CONTEXT_DATASET];
  }
  root.documentElement.dispatchEvent(new CustomEvent(WEBGL_CONTEXT_EVENT));
}

export type ContextRecovery = {
  paused: () => boolean;
  onContextLost: () => void;
  onContextRestored: (rebuild: () => Promise<void>) => Promise<void>;
};

export function markLoadingReadyWhenEmpty(): ReturnType<typeof createLoadingState> {
  const loading = createLoadingState();
  if (loading.snapshot().total === 0) {
    loading.register('story');
    loading.done('story');
  }
  return loading;
}


export function createContextRecovery(doc?: Document): ContextRecovery {
  let paused = false;
  let rebuildPending = false;

  return {
    paused: () => paused,
    onContextLost() {
      paused = true;
      syncWebglContextDataset(true, doc);
    },
    async onContextRestored(rebuild) {
      if (!paused || rebuildPending) return;
      rebuildPending = true;
      try {
        await rebuild();
        paused = false;
        syncWebglContextDataset(false, doc);
      } finally {
        rebuildPending = false;
      }
    },
  };
}

export type RebuildDirectorInput = {
  disposeCurrent: () => void;
} & SceneDirectorOptions;

export async function rebuildSceneDirector(input: RebuildDirectorInput): Promise<SceneDirector> {
  input.disposeCurrent();
  const director = createSceneDirector({
    host: input.host,
    loading: input.loading,
    stageIds: input.stageIds,
    tier: input.tier,
    reducedMotion: input.reducedMotion,
    narrow: input.narrow,
  });
  await director.build();
  director.bindPointer(input.host.renderer.domElement);
  return director;
}

export async function rebuildSceneDirectorOnce(
  recovery: ContextRecovery,
  input: RebuildDirectorInput,
  onRebuilt: (director: SceneDirector) => void,
): Promise<void> {
  await recovery.onContextRestored(async () => {
    const director = await rebuildSceneDirector(input);
    onRebuilt(director);
  });
}