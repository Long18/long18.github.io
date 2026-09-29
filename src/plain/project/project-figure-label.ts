import type { Locale } from '../../i18n';
import { t } from '../../i18n';

export function projectFigureLabel(locale: Locale, number: number): string {
  const template = t(locale, 'plain.project.figure');
  return template.replace('{n}', String(number).padStart(2, '0'));
}