import type { Locale } from '../i18n';
import { t } from '../i18n';

function monthAnchor(iso: string): Date {
  const day = iso.length >= 10 ? iso.slice(0, 10) : `${iso.slice(0, 7)}-01`;
  return new Date(`${day}T12:00:00`);
}

export function formatPlainMonthYear(locale: Locale, iso: string): string {
  const tag = locale === 'vi' ? 'vi-VN' : 'en-US';
  return new Intl.DateTimeFormat(tag, { month: 'long', year: 'numeric' }).format(
    monthAnchor(iso),
  );
}

export function formatPlainDateRange(
  locale: Locale,
  startedOn: string,
  endedOn: string | null,
): string {
  const start = formatPlainMonthYear(locale, startedOn);
  if (!endedOn) {
    return `${start} – ${t(locale, 'plain.about.present')}`;
  }
  return `${start} – ${formatPlainMonthYear(locale, endedOn)}`;
}