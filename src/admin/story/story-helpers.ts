import type { StageContentRow } from '../../content/schema';
import { STAGES } from '../../content/stages';

const STAGE_CONTENT_SEP = '\x1f';

export type StoryTab = 'site-text' | 'stage-content' | 'map';

export const STORY_TABS: StoryTab[] = ['site-text', 'stage-content', 'map'];

export function parseStoryTab(value: string | null): StoryTab {
  if (value === 'stage-content') return 'stage-content';
  if (value === 'map') return 'map';
  return 'site-text';
}

export function isSiteTextKeyUnique(
  key: string,
  existingKeys: readonly string[],
  editingKey?: string,
): boolean {
  const trimmed = key.trim();
  if (!trimmed) return false;
  return !existingKeys.some((k) => k === trimmed && k !== editingKey);
}

export function encodeStageContentId(row: Pick<StageContentRow, 'stage_id' | 'slot' | 'ref_table' | 'ref_id'>): string {
  return [row.stage_id, row.slot, row.ref_table, row.ref_id].join(STAGE_CONTENT_SEP);
}

export function decodeStageContentId(id: string): Pick<StageContentRow, 'stage_id' | 'slot' | 'ref_table' | 'ref_id'> | null {
  const parts = id.split(STAGE_CONTENT_SEP);
  if (parts.length !== 4) return null;
  const [stage_id, slot, ref_table, ref_id] = parts;
  if (!stage_id || !slot || !ref_table || !ref_id) return null;
  return { stage_id, slot, ref_table, ref_id };
}

export const STAGE_REF_TABLES = [
  'profile',
  'experience',
  'education',
  'skill',
  'category',
  'project',
] as const;

export type StageRefTable = (typeof STAGE_REF_TABLES)[number];

export function groupStageContentRows(rows: StageContentRow[]): Map<string, StageContentRow[]> {
  const map = new Map<string, StageContentRow[]>();
  for (const stage of STAGES) {
    map.set(stage.id, []);
  }
  for (const row of rows) {
    const list = map.get(row.stage_id);
    if (list) list.push(row);
  }
  for (const [, list] of map) {
    list.sort((a, b) => a.sort - b.sort);
  }
  return map;
}

export function swapNeighborSort(
  rows: StageContentRow[],
  rowId: string,
  direction: 'up' | 'down',
): StageContentRow[] | null {
  const idx = rows.findIndex((r) => encodeStageContentId(r) === rowId);
  if (idx < 0) return null;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= rows.length) return null;
  const next = rows.map((r) => ({ ...r }));
  const a = next[idx]!;
  const b = next[swapIdx]!;
  const sortA = a.sort;
  a.sort = b.sort;
  b.sort = sortA;
  return next;
}

export function nextSortForStage(rows: StageContentRow[], stageId: string): number {
  const stageRows = rows.filter((r) => r.stage_id === stageId);
  if (stageRows.length === 0) return 0;
  return Math.max(...stageRows.map((r) => r.sort)) + 1;
}

const SITE_TEXT_STAGE_IDS = [
  'press-start',
  'player',
  'shipped',
  'stack',
  'timeline',
  'explore',
] as const;

export function siteTextStageBadge(key: string): string | null {
  const match = /^stage\.([^.]+)\./.exec(key);
  if (!match) return null;
  const index = SITE_TEXT_STAGE_IDS.indexOf(match[1] as (typeof SITE_TEXT_STAGE_IDS)[number]);
  if (index < 0) return null;
  return `Stage ${index}`;
}

export function accentMarkCount(text: string): number {
  return (text.match(/\*[^*]+\*/g) ?? []).length;
}

export function formatTimelineYears(startedOn: string, endedOn: string | null, present: string): string {
  const startYear = startedOn.slice(0, 4);
  if (!endedOn) return `${startYear} – ${present}`;
  const endYear = endedOn.slice(0, 4);
  return `${startYear} – ${endYear}`;
}

export function timelineFromLabel(refTable: string): string {
  if (refTable === 'education') return 'Education';
  if (refTable === 'experience') return 'Experience';
  return refTable;
}

export const STAGE4_REF_TABLES = ['experience', 'education'] as const;

export function refRecordLabel(
  refTable: string,
  record: Record<string, unknown> | undefined,
): string {
  if (!record) return '';
  switch (refTable) {
    case 'profile':
      return String(record.display_name ?? record.id ?? '');
    case 'experience':
      return String(record.company ?? record.id ?? '');
    case 'education':
      return String(record.school ?? record.id ?? '');
    case 'skill':
      return String(record.name ?? record.id ?? '');
    case 'category': {
      const label = record.label as { en?: string } | undefined;
      return label?.en ?? String(record.slug ?? record.id ?? '');
    }
    case 'project': {
      const title = record.title as { en?: string } | undefined;
      return title?.en ?? String(record.slug ?? record.id ?? '');
    }
    default:
      return String(record.id ?? '');
  }
}