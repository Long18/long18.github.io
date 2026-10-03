import type { EngineHint, EnginePhase } from '../../engine/core/engine/snapshot';
import type { I18nKey } from '../../i18n';

export function resolveHintI18nKey(
  phase: EnginePhase,
  hint: EngineHint,
  gateShown: boolean,
  webglContextLost = false,
  stageId = '',
): I18nKey | null {
  if (webglContextLost) return 'hud.hint.restoring';
  if (gateShown) return null;
  if (phase === 'loading') return 'hud.hint.loading';
  if (hint === 'scroll' && stageId === 'explore') return 'hud.hint.pickProject';
  if (hint === 'scroll') return 'hud.hint.scroll';
  if (hint === 'hold') return 'hud.hint.hold';
  return null;
}

export function hintVisible(
  phase: EnginePhase,
  hint: EngineHint,
  gateShown: boolean,
  webglContextLost = false,
  stageId = '',
): boolean {
  return (
    resolveHintI18nKey(phase, hint, gateShown, webglContextLost, stageId) !==
    null
  );
}