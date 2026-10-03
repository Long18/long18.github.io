import type { EnginePhase } from '../../engine/core/engine/snapshot';
import {
  canShowVisitTipAgain,
  readVisitTipShowCount,
  readVisitTipUsed,
  recordVisitTipControlUsed,
  recordVisitTipShown,
} from '../tips/visit-tip-cap';

export const RULER_TIP_IDLE_MS = 4000;
export const RULER_TIP_SESSION_KEY = 'portfolio.tip.ruler';
export const RULER_TIP_USED_KEY = 'portfolio.tip.ruler.used';

export function shouldRunRulerTipIdleTimer(
  phase: EnginePhase,
  menuOpen: boolean,
  controlUsed: boolean,
  showCount: number,
  tipVisible: boolean,
): boolean {
  if (phase !== 'running') return false;
  if (menuOpen) return false;
  if (controlUsed) return false;
  if (tipVisible) return false;
  return canShowVisitTipAgain(showCount);
}

export function shouldHideRulerTipOnJump(
  phase: EnginePhase,
  tipVisible: boolean,
): boolean {
  return tipVisible && phase === 'jumping';
}

export function readRulerTipShowCount(
  storage: Parameters<typeof readVisitTipShowCount>[0],
): number {
  return readVisitTipShowCount(storage, RULER_TIP_SESSION_KEY);
}

export function recordRulerTipShown(
  storage: Parameters<typeof recordVisitTipShown>[0],
): number {
  return recordVisitTipShown(storage, RULER_TIP_SESSION_KEY);
}

export function readRulerTipUsed(
  storage: Parameters<typeof readVisitTipUsed>[0],
): boolean {
  return readVisitTipUsed(storage, RULER_TIP_USED_KEY);
}

export function recordRulerTipUsed(
  storage: Parameters<typeof recordVisitTipControlUsed>[0],
): void {
  recordVisitTipControlUsed(storage, RULER_TIP_USED_KEY);
}