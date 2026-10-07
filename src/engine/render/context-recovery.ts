import { createLoadingState } from '../core/loading/loading-state';
import {
  rebuildSceneDirector,
  type RebuildSceneDirectorInput,
} from './attach-scene-runtime';
import type { SceneDirector } from './scene-director';
import { redirectToPlainMode } from '../../plain/mode/redirect-to-plain';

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

export type ContextRecoveryOptions = {
  doc?: Document;
  onPlainFallback?: () => void;
};

export function markLoadingReadyWhenEmpty(): ReturnType<typeof createLoadingState> {
  const loading = createLoadingState();
  if (loading.snapshot().total === 0) {
    loading.register('story');
    loading.done('story');
  }
  return loading;
}

function normalizeRecoveryOptions(
  docOrOptions?: Document | ContextRecoveryOptions,
): ContextRecoveryOptions | undefined {
  if (!docOrOptions) return undefined;
  if (typeof Document !== 'undefined' && docOrOptions instanceof Document) {
    return { doc: docOrOptions };
  }
  if (
    typeof docOrOptions === 'object' &&
    'documentElement' in docOrOptions &&
    !('onPlainFallback' in docOrOptions) &&
    !('doc' in docOrOptions)
  ) {
    return { doc: docOrOptions as Document };
  }
  return docOrOptions as ContextRecoveryOptions;
}

export function createContextRecovery(
  docOrOptions?: Document | ContextRecoveryOptions,
): ContextRecovery {
  const options = normalizeRecoveryOptions(docOrOptions);
  const doc = options?.doc;
  const onPlainFallback = options?.onPlainFallback ?? redirectToPlainMode;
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
      } catch {
        paused = false;
        syncWebglContextDataset(false, doc);
        onPlainFallback();
      } finally {
        rebuildPending = false;
      }
    },
  };
}

export type { RebuildSceneDirectorInput as RebuildDirectorInput };

export async function rebuildSceneDirectorOnce(
  recovery: ContextRecovery,
  input: RebuildSceneDirectorInput,
  onRebuilt: (director: SceneDirector) => void,
): Promise<void> {
  await recovery.onContextRestored(async () => {
    const director = await rebuildSceneDirector(input);
    if (director) onRebuilt(director);
  });
}