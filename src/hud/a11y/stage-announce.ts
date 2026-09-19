import { STAGES } from '../../content/stages';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';

// Same numbering as the ruler's LV labels: gates are not counted and get no number.
function stageLevel(stageIndex: number): number | null {
  if (STAGES[stageIndex]?.kind !== 'stage') return null;
  return STAGES.slice(0, stageIndex + 1).filter((s) => s.kind === 'stage').length;
}

export function formatStageAnnouncement(
  locale: Locale,
  stageIndex: number,
  title: string,
): string {
  const level = stageLevel(stageIndex);
  if (level === null) return title;
  return t(locale, 'hud.stage.announce')
    .replace('{n}', String(level))
    .replace('{title}', title);
}

export function announceOnStageChange(
  locale: Locale,
  previousIndex: number | null,
  nextIndex: number,
  title: string,
): string {
  if (previousIndex === null || previousIndex === nextIndex) {
    return '';
  }
  return formatStageAnnouncement(locale, nextIndex, title);
}