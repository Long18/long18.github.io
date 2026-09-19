import { STAGES } from '../../content/stages';
import type { Locale } from '../../i18n';
import type { PlainRouteId } from '../../plain/routes';
import { routePath } from '../../plain/routes';

export function activeStagePlainRoute(stageIndex: number): PlainRouteId {
  const stage = STAGES[stageIndex];
  if (stage === undefined) {
    return 'home';
  }
  return stage.plainRoute ?? 'home';
}

export function activeStageTitle(stageIndex: number, locale: Locale): string {
  const stage = STAGES[stageIndex];
  if (stage === undefined) {
    return '';
  }
  return stage.title[locale];
}

export function activeStagePlainHref(
  stageIndex: number,
  locale: Locale,
): string {
  return routePath(activeStagePlainRoute(stageIndex), locale);
}