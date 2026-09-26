import { loadSnapshot } from '../../content/snapshot/load-snapshot';
import type { EngineIntent } from '../core/engine/snapshot';
import type { EngineSnapshot } from '../core/engine/snapshot';
import type { LoadingState } from '../core/loading/loading-state';
import type { QualityTier } from '../core/quality/quality-manager';
import { STAGES } from '../../content/stages';
import { toStageSegment } from '../stages/stage-segment';
import { bindStageSnapshot, viewFor } from '../stages/stage-registry';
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
  stageId: string | null;
  reducedMotion: boolean;
  timelineEntryCount: number;
  dispatch: (intent: EngineIntent) => void;
};
const runtimeSlots = new WeakMap<SceneDirector, RuntimeSlot>();

const noopDispatch = (): void => {};

export function segmentsFromContent() {
  return STAGES.map((stage) => toStageSegment(stage, viewFor(stage.id)));
}

export type SceneRuntime = {
  director: SceneDirector;
  segments: ReturnType<typeof segmentsFromContent>;
};

export async function createSceneRuntime(opts: {
  host: RendererHost;
  loading: LoadingState;
  tier: QualityTier;
  reducedMotion: boolean;
  narrow: boolean;
  dispatch?: (intent: EngineIntent) => void;
}): Promise<SceneRuntime> {
  bindStageSnapshot(loadSnapshot('en'));
  const segments = segmentsFromContent();
  const director = createSceneDirector({
    host: opts.host,
    loading: opts.loading,
    stageIds: STAGES.map((s) => s.id),
    tier: opts.tier,
    reducedMotion: opts.reducedMotion,
    narrow: opts.narrow,
  });
  await director.build();
  director.bindPointer(opts.host.renderer.domElement);
  const touch = createSubjectTouch();
  const detachTouch = attachSubjectTouch(opts.host.renderer.domElement, touch);
  const timelineEntryCount = stageDataTimeline(loadSnapshot('en')).entryCount;
  runtimeSlots.set(director, {
    touch,
    host: opts.host,
    quality: createQualityFollow(),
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
  return { director, segments };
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
    slot.touch.bindView(viewFor(snapshot.stageId), slot.reducedMotion);
  }
  slot.touch.frame(dt, director.camera);
}