import { dateColumnToMonth } from '../kit/month-value';

import { aboutText } from './about-text';

export function formatAboutDateRange(
  startedOn: string,
  endedOn: string | null,
): string {
  const start = dateColumnToMonth(startedOn) || startedOn.slice(0, 7);
  if (!endedOn) {
    return `${start} – ${aboutText.present}`;
  }
  const end = dateColumnToMonth(endedOn) || endedOn.slice(0, 7);
  return `${start} – ${end}`;
}