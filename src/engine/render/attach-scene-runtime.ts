import { loadSnapshot } from '../../content/snapshot/load-snapshot';
import type { EngineSnapshot } from '../core/engine/snapshot';
import type { LoadingState } from '../core/loading/loading-state';
import type { QualityTier } from '../core/quality/quality-manager';
import { STAGES } from '../../content/stages';
import { toStageSegment } from '../stages/stage-segment';
import { bindStageSnapshot, viewFor } from '../stages/stage-registry';
import { createSceneDirector, type SceneDirector } from './scene-director';
import type { RendererHost } from './renderer-host';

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
  return { director, segments };
}

export function renderSceneFrame(
  director: SceneDirector,
  snapshot: EngineSnapshot,
  dt: number,
  onFrameKept?: () => void,
): void {
  director.frame(snapshot, dt, onFrameKept);
}