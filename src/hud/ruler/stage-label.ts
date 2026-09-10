import type { Locale, I18nKey } from '../../i18n';
import { t } from '../../i18n';

export function formatStageLabel(locale: Locale, level: string): string {
  return t(locale, 'hud.stage.label' satisfies I18nKey).replace(
    '{stage}',
    level,
  );
}

export function formatJumpingLabel(locale: Locale, level: string): string {
  return t(locale, 'hud.ruler.jumping' satisfies I18nKey).replace(
    '{stage}',
    level,
  );
}