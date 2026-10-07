import type { EngineSnapshot } from '../core/engine/snapshot';
import type { GradeLook } from './grade-config';
import { viewFor } from '../stages/stage-registry';
import type { StagePalette } from '../stages/stage-context';
import type { StageViewLook } from '../stages/stage-view';
import { holdGradeFromSnapshot, neutralGradeTarget } from './passes/pass-chain';
import { gradeUniformsFromLook } from './passes/grade-ease';
import { tunnelHandoverZoom } from './passes/tunnel-zoom';

function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.replace('#', '');
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((c) => c + c)
          .join('')
      : raw;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255) as [
    number,
    number,
    number,
  ];
}

function readViewLook(stageId: string | null): StageViewLook | undefined {
  if (!stageId) return undefined;
  const view = viewFor(stageId);
  if (!view || !('look' in view)) return undefined;
  return (view as { look: StageViewLook }).look;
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
  const viewLook = readViewLook(snapshot.stageId);
  const tunnel = tunnelHandoverZoom(snapshot.handover);
  const accent = hexToRgb(palette.accentStrong);

  if (viewLook !== undefined && typeof viewLook === 'object') {
    const look = viewLook as GradeLook;
    const grade = gradeUniformsFromLook(look);
    const zoom = Math.max(Math.max(0, 1 - look.zoom), tunnel);
    return { grade, zoom, tint: accent };
  }

  const numLook = typeof viewLook === 'number' ? viewLook : 0;
  const hold = holdGradeFromSnapshot(snapshot, palette, numLook);
  return { grade: hold.grade, zoom: Math.max(hold.zoom, tunnel), tint: hold.tintColor };
}