import type { EngineSnapshot } from '../core/engine/snapshot';
import { viewFor } from '../stages/stage-registry';
import type { StagePalette } from '../stages/stage-context';
import { holdGradeFromSnapshot, neutralGradeTarget } from './passes/pass-chain';
import { tunnelHandoverZoom } from './passes/tunnel-zoom';

function viewLook(stageId: string | null): number {
  if (!stageId) return 0;
  const view = viewFor(stageId);
  if (!view || !('look' in view)) return 0;
  const maybe = view as { look: number };
  return typeof maybe.look === 'number' ? maybe.look : 0;
}

export type StageHoldState = {
  lastHold: number;
};

export function tickStageHold(
  snapshot: EngineSnapshot,
  state: StageHoldState,
): void {
  const view = viewFor(snapshot.stageId);
  if (!view) return;
  const p = snapshot.gate?.holdProgress ?? 0;
  if (p > 0) {
    view.hold?.(p);
    view.holdLook?.(p);
  } else if (state.lastHold > 0 && p === 0) {
    view.holdCancel?.();
  }
  state.lastHold = p;
}

export function gradeAndZoomForFrame(
  snapshot: EngineSnapshot,
  palette: StagePalette,
): { grade: ReturnType<typeof neutralGradeTarget>; zoom: number; tint: [number, number, number] } {
  const look = viewLook(snapshot.stageId);
  const hold = holdGradeFromSnapshot(snapshot, palette, look);
  const tunnel = tunnelHandoverZoom(snapshot.handover);
  return { grade: hold.grade, zoom: Math.max(hold.zoom, tunnel), tint: hold.tintColor };
}