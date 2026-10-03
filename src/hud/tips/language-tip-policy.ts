import type { Locale } from '../../i18n';
import type { EnginePhase } from '../../engine/core/engine/snapshot';
import {
  canShowVisitTipAgain,
  readVisitTipShowCount,
  readVisitTipUsed,
  recordVisitTipControlUsed,
  recordVisitTipShown,
} from './visit-tip-cap';

export const LANGUAGE_TIP_IDLE_MS = 4000;
export const LANGUAGE_TIP_SESSION_KEY = 'portfolio.tip.language';
export const LANGUAGE_TIP_USED_KEY = 'portfolio.tip.language.used';

export function browserLocaleMismatch(
  pageLocale: Locale,
  browserLanguage: string,
): boolean {
  const lang = browserLanguage.toLowerCase();
  if (pageLocale === 'en' && lang.startsWith('vi')) return true;
  if (pageLocale === 'vi' && lang.startsWith('en')) return true;
  return false;
}

export function shouldRunLanguageTipIdleTimer(
  mismatch: boolean,
  phase: EnginePhase,
  menuOpen: boolean,
  controlUsed: boolean,
  showCount: number,
  tipVisible: boolean,
): boolean {
  if (!mismatch) return false;
  if (phase === 'loading') return false;
  if (menuOpen) return false;
  if (controlUsed) return false;
  if (tipVisible) return false;
  return canShowVisitTipAgain(showCount);
}

export function readLanguageTipShowCount(
  storage: Parameters<typeof readVisitTipShowCount>[0],
): number {
  return readVisitTipShowCount(storage, LANGUAGE_TIP_SESSION_KEY);
}

export function recordLanguageTipShown(
  storage: Parameters<typeof recordVisitTipShown>[0],
): number {
  return recordVisitTipShown(storage, LANGUAGE_TIP_SESSION_KEY);
}

export function readLanguageTipUsed(
  storage: Parameters<typeof readVisitTipUsed>[0],
): boolean {
  return readVisitTipUsed(storage, LANGUAGE_TIP_USED_KEY);
}

export function recordLanguageTipUsed(
  storage: Parameters<typeof recordVisitTipControlUsed>[0],
): void {
  recordVisitTipControlUsed(storage, LANGUAGE_TIP_USED_KEY);
}