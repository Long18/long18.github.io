import {
  attachRuntimeToDirector,
  buildAndWireSceneDirector,
  prepareSceneRuntimeContent,
  type SceneRuntimeWireOptions,
} from './scene-runtime-wire';
import { createSceneDirector, type SceneDirector } from './scene-director';
import { STAGES } from '../../content/stages';

export type {
  SceneRuntimeWireOptions,
} from './scene-runtime-wire';
export {
  buildAndWireSceneDirector,
  prepareSceneRuntimeContent,
  renderSceneFrame,
  segmentsFromContent,
} from './scene-runtime-wire';

export type SceneRuntime = {
  director: SceneDirector;
  segments: ReturnType<typeof prepareSceneRuntimeContent>['segments'];
};

export async function createSceneRuntime(
  opts: SceneRuntimeWireOptions & { signal?: AbortSignal },
): Promise<SceneRuntime> {
  const { segments, stageViews, timelineEntryCount } = prepareSceneRuntimeContent();
  const director = await buildAndWireSceneDirector(
    opts,
    stageViews,
    timelineEntryCount,
    opts.signal,
  );
  if (opts.signal?.aborted) {
    director.dispose();
    throw new DOMException('Aborted', 'AbortError');
  }
  return { director, segments };
}

export type RebuildSceneDirectorInput = {
  disposeCurrent: () => void;
  isAlive?: () => boolean;
  /** Ignored — STAGES content order is used; kept for App call-site compat. */
  stageIds?: readonly string[];
} & SceneRuntimeWireOptions;

/** Same wiring as createSceneRuntime, after disposing the current director. */
export async function rebuildSceneDirector(
  input: RebuildSceneDirectorInput,
): Promise<SceneDirector | null> {
  input.disposeCurrent();
  const { stageViews, timelineEntryCount } = prepareSceneRuntimeContent();
  const director = createSceneDirector({
    host: input.host,
    loading: input.loading,
    stageIds: STAGES.map((s) => s.id),
    tier: input.tier,
    reducedMotion: input.reducedMotion,
    narrow: input.narrow,
    stageViews,
  });
  try {
    await director.build();
  } catch (err) {
    director.dispose();
    throw err;
  }
  if (input.isAlive && !input.isAlive()) {
    director.dispose();
    return null;
  }
  attachRuntimeToDirector(director, input, stageViews, timelineEntryCount);
  return director;
}
/** A cancelled run (React StrictMode's first effect) ends with AbortError; anything else is a real failure. */
export function rethrowUnlessAborted(error: unknown): void {
  if (!(error instanceof DOMException && error.name === 'AbortError')) throw error;
}
