import type { I18nKey } from '../../i18n';

export function gateAriaKey(stageIndex: number): I18nKey {
  return stageIndex === 0 ? 'hud.gate.ariaStart' : 'hud.gate.ariaContinue';
}

export function gateLabelKey(stageIndex: number): I18nKey {
  return stageIndex === 0 ? 'hud.gate.labelStart' : 'hud.gate.labelContinue';
}