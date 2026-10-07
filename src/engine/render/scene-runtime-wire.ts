import { loadSnapshot } from '../../content/snapshot/load-snapshot';
import type { EngineIntent, EngineSnapshot } from '../core/engine/snapshot';
import type { LoadingState } from '../core/loading/loading-state';
import type { QualityTier } from '../core/quality/quality-manager';
import { STAGES } from '../../content/stages';
import { toStageSegment } from '../stages/stage-segment';
import { bindStageSnapshot, viewFor } from '../stages/stage-registry';
import type { StageContext } from '../stages/stage-context';
import type { StageView } from '../stages/stage-view';
import { stageDataTimeline } from '../stages/stage-data';
import { dispatchTimelinePlaceScroll } from './timeline-place-scroll-dispatch';
import { createSceneDirector, type SceneDirector } from './scene-director';
import type { RendererHost } from './renderer-host';
import { createQualityFollow } from './quality-follow';
import { attachSubjectTouch } from './attach-subject-touch';
import { createSubjectTouch, type SubjectTouch } from './subject-touch';

type RuntimeSlot = {
  touch: SubjectTouch;
  host: RendererHost;
  quality: ReturnType<typeof createQualityFollow>;
  stageViews: ReadonlyMap<string, StageView<StageContext>>;
  stageId: string | null;
  reducedMotion: boolean;
  timelineEntryCount: number;
  dispatch: (intent: EngineIntent) => void;
};
const runtimeSlots = new WeakMap<SceneDirector, RuntimeSlot>();

const noopDispatch = (): void => {};

export type SceneRuntimeWireOptions = {
  host: RendererHost;
  loading: LoadingState;
  tier: QualityTier;
  reducedMotion: boolean;
  narrow: boolean;
  dispatch?: (intent: EngineIntent) => void;
};

function segmentsFromViews(
  stageViews: ReadonlyMap<string, StageView<StageContext>>,
) {
  return STAGES.map((stage) => {
    const view = stageViews.get(stage.id);
    return toStageSegment(stage, view);
  });
}

export function prepareSceneRuntimeContent(): {
  segments: ReturnType<typeof segmentsFromViews>;
  stageViews: ReadonlyMap<string, StageView<StageContext>>;
  timelineEntryCount: number;
} {
  const snapshot = loadSnapshot('en');
  bindStageSnapshot(snapshot);
  const stageViews = new Map<string, StageView<StageContext>>();
  for (const stage of STAGES) {
    const view = viewFor(stage.id);
    if (view) stageViews.set(stage.id, view);
  }
  return {
    segments: segmentsFromViews(stageViews),
    stageViews,
    timelineEntryCount: stageDataTimeline(snapshot).entryCount,
  };
}

export function segmentsFromContent() {
  const snapshot = loadSnapshot('en');
  bindStageSnapshot(snapshot);
  return segmentsFromViews(
    new Map(STAGES.map((s) => [s.id, viewFor(s.id)!] as const)),
  );
}

function wireRuntimeSlot(
  director: SceneDirector,
  opts: SceneRuntimeWireOptions,
  stageViews: ReadonlyMap<string, StageView<StageContext>>,
  timelineEntryCount: number,
): void {
  const touch = createSubjectTouch();
  const detachTouch = attachSubjectTouch(opts.host.renderer.domElement, touch);
  runtimeSlots.set(director, {
    touch,
    host: opts.host,
    quality: createQualityFollow(),
    stageViews,
    stageId: null,
    reducedMotion: opts.reducedMotion,
    timelineEntryCount,
    dispatch: opts.dispatch ?? noopDispatch,
  });
  const disposeDirector = director.dispose;
  director.dispose = () => {
    detachTouch();
    touch.dispose();
    runtimeSlots.delete(director);
    disposeDirector();
  };
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }
}

export async function buildAndWireSceneDirector(
  opts: SceneRuntimeWireOptions,
  stageViews: ReadonlyMap<string, StageView<StageContext>>,
  timelineEntryCount: number,
  signal?: AbortSignal,
): Promise<SceneDirector> {
  throwIfAborted(signal);
  const director = createSceneDirector({
    host: opts.host,
    loading: opts.loading,
    stageIds: STAGES.map((s) => s.id),
    tier: opts.tier,
    reducedMotion: opts.reducedMotion,
    narrow: opts.narrow,
    stageViews,
  });
  try {
    await director.build();
  } catch (err) {
    director.dispose();
    throw err;
  }
  if (signal?.aborted) {
    director.dispose();
    throw new DOMException('Aborted', 'AbortError');
  }
  attachRuntimeToDirector(director, opts, stageViews, timelineEntryCount);
  return director;
}

export function attachRuntimeToDirector(
  director: SceneDirector,
  opts: SceneRuntimeWireOptions,
  stageViews: ReadonlyMap<string, StageView<StageContext>>,
  timelineEntryCount: number,
): void {
  director.bindPointer(opts.host.renderer.domElement);
  wireRuntimeSlot(director, opts, stageViews, timelineEntryCount);
}

export function renderSceneFrame(
  director: SceneDirector,
  snapshot: EngineSnapshot,
  dt: number,
  onFrameKept?: () => void,
): void {
  const slot = runtimeSlots.get(director);
  if (slot) {
    slot.quality.follow(slot.host, snapshot);
    dispatchTimelinePlaceScroll(snapshot, slot.timelineEntryCount, slot.dispatch);
  }
  director.frame(snapshot, dt, onFrameKept);
  if (!slot) return;
  if (slot.stageId !== snapshot.stageId) {
    slot.stageId = snapshot.stageId;
    slot.touch.bindView(slot.stageViews.get(snapshot.stageId), slot.reducedMotion);
  }
  slot.touch.frame(dt, director.camera);
}