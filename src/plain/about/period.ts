import { translate, type Locale } from '../../i18n/messages';

/** `2025-01` or `2025-01-15` (content dates) as a UTC date, so the month never shifts with the visitor's zone. */
function toDate(value: string): Date {
  const [year, month = '01', day = '01'] = value.split('-');
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
}

/** "Jan 2025 — Now" / "thg 1, 2025 — Hiện tại": a role's span for the quest log. */
export function formatPeriod(start: string, end: string | null, locale: Locale): string {
  const format = new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const to = end ? format.format(toDate(end)) : translate(locale, 'plain.about.now');
  return `${format.format(toDate(start))} — ${to}`;
}
