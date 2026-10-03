import type { Locale } from '../../i18n';
import { t } from '../../i18n';

export function formatXpToast(locale: Locale, amount: number): string {
  return t(locale, 'xp.toast.awarded').replace('{amount}', String(amount));
}