import { dateColumnToMonth } from '../kit/month-value';

import { aboutText } from './about-text';

function yearFrom(iso: string): string {
  const month = dateColumnToMonth(iso);
  if (month) return month.slice(0, 4);
  return iso.slice(0, 4);
}

/** Port About tables: years only, e.g. `2025 – now`. */
export function formatAboutDateRange(
  startedOn: string,
  endedOn: string | null,
): string {
  const start = yearFrom(startedOn);
  if (!endedOn) {
    return `${start} – ${aboutText.present}`;
  }
  return `${start} – ${yearFrom(endedOn)}`;
}