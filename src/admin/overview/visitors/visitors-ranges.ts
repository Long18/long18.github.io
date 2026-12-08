export type PeriodDays = 7 | 30 | 90;

export function toIso(d: Date): string {
  return d.toISOString();
}

/** Local midnight of the day `date` falls on. */
export function localDayStart(date: Date): Date {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
}
