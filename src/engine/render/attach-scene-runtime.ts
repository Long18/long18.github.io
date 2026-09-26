import { loadSnapshot } from '../../content/snapshot/load-snapshot';
import type { EngineSnapshot } from '../core/engine/snapshot';
import type { LoadingState } from '../core/loading/loading-state';
import type { QualityTier } from '../core/quality/quality-manager';
import { STAGES } from '../../content/stages';
import { toStageSegment } from '../stages/stage-segment';
import { bindStageSnapshot, viewFor } from '../stages/stage-registry';
import { createSceneDirector, type SceneDirector } from './scene-director';
import type { RendererHost } from './renderer-host';
import { attachSubjectTouch } from './attach-subject-touch';
import { createSubjectTouch, type SubjectTouch } from './subject-touch';

type TouchSlot = { touch: SubjectTouch; stageId: string | null; reducedMotion: boolean };
const touchSlots = new WeakMap<SceneDirector, TouchSlot>();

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
  touchSlots.set(director, { touch, stageId: null, reducedMotion: opts.reducedMotion });
  const disposeDirector = director.dispose;
  director.dispose = () => {
    detachTouch();
    touch.dispose();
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
  director.frame(snapshot, dt, onFrameKept);
  const slot = touchSlots.get(director);
  if (!slot) return;
  if (slot.stageId !== snapshot.stageId) {
    slot.stageId = snapshot.stageId;
    slot.touch.bindView(viewFor(snapshot.stageId), slot.reducedMotion);
  }
  slot.touch.frame(dt, director.camera);
}