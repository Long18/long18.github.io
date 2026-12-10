import type { ProjectMediaRow } from './schema';

function english(text: ProjectMediaRow['alt'] | ProjectMediaRow['caption']): string {
  return text?.en?.trim() ?? '';
}

/**
 * Block media that only had Alt used to draw that text under the figure.
 * Copy Alt into Caption when Caption has no English, so the page keeps the line
 * after Caption and Alt were split.
 */
export function backfillProjectMediaCaption(row: ProjectMediaRow): ProjectMediaRow {
  if (row.slot !== 'block') return row;
  if (english(row.caption)) return row;
  if (!english(row.alt)) return row;
  return { ...row, caption: { en: row.alt!.en, ...(row.alt!.vi !== undefined ? { vi: row.alt!.vi } : {}) } };
}
