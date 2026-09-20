import type { CoverKind } from '../../core/covers/cover-kind';
import { coverSpec } from '../../core/covers/cover-kind';
import type { EngineHandoverSnapshot } from '../../core/engine/snapshot';

export const PASS_CHAIN_ORDER = [
  'render',
  'grade',
  'cover',
  'output',
] as const;

export function coverPassActive(handover: EngineHandoverSnapshot | null): boolean {
  return handover !== null && handover.cover !== 'cut';
}

export function handoverRenderScale(handover: EngineHandoverSnapshot | null): number {
  if (!handover || handover.cover === 'cut') return 1;
  return 0.8;
}

export function effectiveCoverForRender(
  kind: CoverKind,
  reducedMotion: boolean,
): CoverKind {
  return reducedMotion ? 'cut' : kind;
}

export function shouldCaptureOutgoingFrame(
  handover: EngineHandoverSnapshot | null,
  alreadyCaptured: boolean,
  reducedMotion: boolean,
): boolean {
  if (alreadyCaptured || !handover) return false;
  const kind = effectiveCoverForRender(handover.cover, reducedMotion);
  return coverSpec(kind).needsOutgoingFrame;
}

export function paperAmountForHandover(
  handover: EngineHandoverSnapshot | null,
  reducedMotion: boolean,
): number {
  if (!handover) return 0;
  const kind = effectiveCoverForRender(handover.cover, reducedMotion);
  if (kind !== 'paper') return 0;
  const t = handover.t;
  return t < 0.5 ? t * 2 : (1 - t) * 2;
}

export function tunnelWhiteForHandover(
  handover: EngineHandoverSnapshot | null,
  reducedMotion: boolean,
): number {
  if (!handover) return 0;
  const kind = effectiveCoverForRender(handover.cover, reducedMotion);
  if (kind !== 'tunnel') return 0;
  const swap = coverSpec(kind).swapAt;
  return handover.t >= swap * 0.85 ? Math.min(1, (handover.t - swap * 0.85) / 0.15) : 0;
}