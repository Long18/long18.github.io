import type { EnginePhase } from '../../engine/core/engine/snapshot';
import type { I18nKey } from '../../i18n';

export function resolveKeysI18nKey(
  phase: EnginePhase,
  gateShown: boolean,
  menuOpen: boolean,
): I18nKey | null {
  if (menuOpen) return 'hud.keys.scrollHoldMenu';
  if (phase === 'loading' || phase === 'jumping') return null;
  if (phase === 'gate') return 'hud.keys.hold';
  if (gateShown) return 'hud.keys.holdMenu';
  if (phase === 'running') return 'hud.keys.scrollMenu';
  return null;
}

export function keysLineVisible(
  finePointer: boolean,
  phase: EnginePhase,
  menuOpen: boolean,
): boolean {
  if (!finePointer) return false;
  if (menuOpen) return true;
  return phase === 'gate' || phase === 'running';
}