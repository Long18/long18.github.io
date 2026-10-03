import type {
  ProjectBlockRow,
  ProjectMediaRow,
  ProjectRow,
  ProjectSectionRow,
} from '../../content/schema';

export type PublishCheckCode =
  | 'media_alt_en'
  | 'media_poster'
  | 'highlights_count'
  | 'section_empty';

export type PublishCheckTab = 'basics' | 'card' | 'page';

export type PublishCheckPlace =
  | { tab: 'card'; mediaId?: string }
  | { tab: 'page'; mediaId?: string; sectionId?: string }
  | { tab: PublishCheckTab };

export type PublishCheckFailure = {
  code: PublishCheckCode;
  place: PublishCheckPlace;
};

export type PublishCheckInput = {
  project: ProjectRow;
  sections: ProjectSectionRow[];
  blocks: ProjectBlockRow[];
  media: ProjectMediaRow[];
};

const HIGHLIGHTS_MAX = 4;

function mediaTab(slot: ProjectMediaRow['slot']): PublishCheckTab {
  return slot === 'cover' ? 'card' : 'page';
}

function isDeliberatelyEmptyCover(row: ProjectMediaRow): boolean {
  return row.slot === 'cover' && !row.path?.trim() && !row.url?.trim();
}

function hasEnglishAlt(row: ProjectMediaRow): boolean {
  return Boolean(row.alt?.en.trim());
}

function needsPoster(row: ProjectMediaRow): boolean {
  return row.kind === 'video' || row.kind === 'animation';
}

function hasPoster(row: ProjectMediaRow): boolean {
  return Boolean(row.poster_path?.trim());
}

function mediaFailures(rows: ProjectMediaRow[]): PublishCheckFailure[] {
  const out: PublishCheckFailure[] = [];
  for (const row of rows) {
    if (isDeliberatelyEmptyCover(row)) continue;
    const tab = mediaTab(row.slot);
    if (!hasEnglishAlt(row)) {
      out.push({ code: 'media_alt_en', place: { tab, mediaId: row.id } });
    }
    if (needsPoster(row) && !hasPoster(row)) {
      out.push({ code: 'media_poster', place: { tab, mediaId: row.id } });
    }
  }
  return out;
}

function highlightFailures(project: ProjectRow): PublishCheckFailure[] {
  if (project.highlights.length <= HIGHLIGHTS_MAX) return [];
  return [{ code: 'highlights_count', place: { tab: 'card' } }];
}

function sectionFailures(
  sections: ProjectSectionRow[],
  blocks: ProjectBlockRow[],
): PublishCheckFailure[] {
  const blocksBySection = new Map<string, number>();
  for (const block of blocks) {
    blocksBySection.set(block.section_id, (blocksBySection.get(block.section_id) ?? 0) + 1);
  }
  return sections
    .filter((section) => (blocksBySection.get(section.id) ?? 0) === 0)
    .map((section) => ({
      code: 'section_empty' as const,
      place: { tab: 'page' as const, sectionId: section.id },
    }));
}

export function publishCheckFailures(input: PublishCheckInput): PublishCheckFailure[] {
  return [
    ...highlightFailures(input.project),
    ...mediaFailures(input.media),
    ...sectionFailures(input.sections, input.blocks),
  ];
}

export function publishChecksPass(input: PublishCheckInput): boolean {
  return publishCheckFailures(input).length === 0;
}