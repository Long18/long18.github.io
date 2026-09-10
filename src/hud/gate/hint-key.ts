import type { EngineHint, EnginePhase } from '../../engine/core/engine/snapshot';
import type { I18nKey } from '../../i18n';

export function resolveHintI18nKey(
  phase: EnginePhase,
  hint: EngineHint,
  gateShown: boolean,
): I18nKey | null {
  if (gateShown) return null;
  if (phase === 'loading') return 'hud.hint.loading';
  if (hint === 'scroll') return 'hud.hint.scroll';
  if (hint === 'hold') return 'hud.hint.hold';
  return null;
}

export function hintVisible(
  phase: EnginePhase,
  hint: EngineHint,
  gateShown: boolean,
): boolean {
  return resolveHintI18nKey(phase, hint, gateShown) !== null;
}