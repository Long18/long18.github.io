export type PeriodDays = 7 | 30 | 90;

export function utcDayStart(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function rangeWindow(days: number, end = new Date()): { from: Date; to: Date } {
  const to = utcDayStart(end);
  to.setUTCDate(to.getUTCDate() + 1);
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - days);
  return { from, to };
}

export function previousWindow(days: number, end = new Date()): { from: Date; to: Date } {
  const current = rangeWindow(days, end);
  const to = new Date(current.from);
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - days);
  return { from, to };
}

export function toIso(d: Date): string {
  return d.toISOString();
}