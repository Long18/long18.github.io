import type { PanelAnchor } from './stage-text-beats';

export function anchorClass(anchor: PanelAnchor): string {
  return `stage-panels__anchor--${anchor}`;
}