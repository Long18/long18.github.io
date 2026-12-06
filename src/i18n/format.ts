import type { Locale } from './messages';

/**
 * Date formatting per locale.
 * - English (en): MM/dd/yyyy (US format)
 * - Vietnamese (vi): dd/MM/yyyy
 */
export function formatDate(date: Date, locale: Locale): string {
  const options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  };
  if (locale === 'vi') {
    // Vietnamese: dd/MM/yyyy
    return new Intl.DateTimeFormat('vi-VN', options).format(date);
  }
  // English: MM/dd/yyyy
  return new Intl.DateTimeFormat('en-US', options).format(date);
}

/**
 * Number formatting per locale.
 * - English (en): comma as thousands separator (1,000.00)
 * - Vietnamese (vi): dot as thousands separator (1.000,00)
 */
export function formatNumber(value: number, locale: Locale, options?: Intl.NumberFormatOptions): string {
  const defaultOptions: Intl.NumberFormatOptions = {
    useGrouping: true,
    ...options,
  };
  if (locale === 'vi') {
    return new Intl.NumberFormat('vi-VN', defaultOptions).format(value);
  }
  return new Intl.NumberFormat('en-US', defaultOptions).format(value);
}