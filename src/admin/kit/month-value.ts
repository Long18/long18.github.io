/** `YYYY-MM` from a month picker ↔ `YYYY-MM-01` for Postgres date columns. */
export function monthToDateColumn(month: string): string | null {
  const m = month.trim();
  if (!m) return null;
  if (!/^\d{4}-\d{2}$/.test(m)) return null;
  return `${m}-01`;
}

export function dateColumnToMonth(date: string | null | undefined): string {
  if (!date) return '';
  const head = date.slice(0, 7);
  return /^\d{4}-\d{2}$/.test(head) ? head : '';
}

export function isPresentEndDate(month: string): boolean {
  return month.trim() === '';
}