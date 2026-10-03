import type { Locale } from '../../i18n';
import { t } from '../../i18n';

export function viewerOpenLabel(locale: Locale, caption: string): string {
  return t(locale, 'plain.project.viewer.open').replace('{caption}', caption);
}