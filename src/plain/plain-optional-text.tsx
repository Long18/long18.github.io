import type { Locale } from '../i18n';
import { t } from '../i18n';

const mutedClass = 'text-[var(--hud-fg-muted)]';

export type PlainOptionalTextProps = {
  locale: Locale;
  value: string;
};

export function PlainOptionalText({ locale, value }: PlainOptionalTextProps) {
  if (value.trim()) {
    return <>{value}</>;
  }
  return <span className={mutedClass}>{t(locale, 'plain.comingSoon')}</span>;
}