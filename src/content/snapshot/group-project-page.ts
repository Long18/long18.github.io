import { backfillProjectMediaCaption } from '../backfill-project-media-caption';
import type { SnapshotLocale } from './resolve-i18n';
import { resolveI18n } from './resolve-i18n';
import {
  projectBlockRowSchema,
  projectMediaRowSchema,
  projectSectionRowSchema,
  type ProjectBlockRow,
  type ProjectMediaRow,
  type ProjectSectionRow,
  type ProjectRow,
} from '../schema';

export type ResolvedProjectMedia = Omit<ProjectMediaRow, 'alt' | 'caption'> & {
  alt: string;
  caption: string;
  /** Public path or embed URL for plain/works covers. */
  asset_path: string | null;
};

export type ResolvedProjectBlock = Omit<
  ProjectBlockRow,
  'heading' | 'body' | 'items'
> & {
  heading: string;
  body: string;
  items: ProjectBlockRow['items'];
  media: ResolvedProjectMedia[];
};

export type ResolvedProjectSection = Omit<ProjectSectionRow, 'title'> & {
  title: string;
  blocks: ResolvedProjectBlock[];
};

export type ProjectPageRows = {
  project_section: unknown[];
  project_block: unknown[];
  project_media: unknown[];
};

function parseRow<T>(
  table: string,
  schema: { parse: (raw: unknown) => T },
  raw: unknown,
  id: string,
): T {
  try {
    return schema.parse(raw);
  } catch {
    throw new Error(`Parse failed for ${table} row "${id}"`);
  }
}

function resolveOptionalText(
  text: ProjectBlockRow['heading'],
  locale: SnapshotLocale,
): string {
  if (text === null) return '';
  return resolveI18n(text, locale);
}

function resolveMedia(
  row: ProjectMediaRow,
  locale: SnapshotLocale,
): ResolvedProjectMedia {
  const filled = backfillProjectMediaCaption(row);
  return {
    ...filled,
    alt: filled.alt ? resolveI18n(filled.alt, locale) : '',
    caption: filled.caption ? resolveI18n(filled.caption, locale) : '',
    asset_path: filled.path ?? filled.url ?? null,
  };
}

function resolveBlock(
  row: ProjectBlockRow,
  mediaByBlock: Map<string, ProjectMediaRow[]>,
  locale: SnapshotLocale,
): ResolvedProjectBlock {
  const blockMedia = (mediaByBlock.get(row.id) ?? [])
    .sort((a, b) => a.sort - b.sort)
    .map((m) => resolveMedia(m, locale));
  return {
    ...row,
    heading: resolveOptionalText(row.heading, locale),
    body: resolveOptionalText(row.body, locale),
    items: row.items,
    media: blockMedia,
  };
}

export function groupProjectPage(
  projects: ProjectRow[],
  rows: ProjectPageRows,
  locale: SnapshotLocale,
): Map<string, { sections: ResolvedProjectSection[]; cover: ResolvedProjectMedia | null; hero: ResolvedProjectMedia | null }> {
  const publishedIds = new Set(
    projects.filter((p) => p.published).map((p) => p.id),
  );

  const sections = rows.project_section
    .map((raw) => {
      const id =
        raw !== null && typeof raw === 'object' && 'id' in raw
          ? String((raw as Record<string, unknown>).id)
          : 'unknown';
      return parseRow('project_section', projectSectionRowSchema, raw, id);
    })
    .filter((s) => publishedIds.has(s.project_id))
    .sort((a, b) => a.sort - b.sort);

  const blocks = rows.project_block.map((raw) => {
    const id =
      raw !== null && typeof raw === 'object' && 'id' in raw
        ? String((raw as Record<string, unknown>).id)
        : 'unknown';
    return parseRow('project_block', projectBlockRowSchema, raw, id);
  });

  const sectionIds = new Set(sections.map((s) => s.id));
  const blocksBySection = new Map<string, ProjectBlockRow[]>();
  for (const block of blocks) {
    if (!sectionIds.has(block.section_id)) continue;
    const list = blocksBySection.get(block.section_id) ?? [];
    list.push(block);
    blocksBySection.set(block.section_id, list);
  }

  const mediaRows = rows.project_media
    .map((raw) => {
      const id =
        raw !== null && typeof raw === 'object' && 'id' in raw
          ? String((raw as Record<string, unknown>).id)
          : 'unknown';
      return parseRow('project_media', projectMediaRowSchema, raw, id);
    })
    .filter((m) => publishedIds.has(m.project_id));

  const mediaByBlock = new Map<string, ProjectMediaRow[]>();
  const coverByProject = new Map<string, ProjectMediaRow>();
  const heroByProject = new Map<string, ProjectMediaRow>();

  for (const media of mediaRows) {
    if (media.slot === 'block' && media.block_id) {
      const list = mediaByBlock.get(media.block_id) ?? [];
      list.push(media);
      mediaByBlock.set(media.block_id, list);
    } else if (media.slot === 'cover') {
      coverByProject.set(media.project_id, media);
    } else if (media.slot === 'hero') {
      heroByProject.set(media.project_id, media);
    }
  }

  const sectionsByProject = new Map<string, ResolvedProjectSection[]>();
  for (const section of sections) {
    const blockRows = (blocksBySection.get(section.id) ?? []).sort(
      (a, b) => a.sort - b.sort,
    );
    const resolved: ResolvedProjectSection = {
      ...section,
      title: resolveI18n(section.title, locale),
      blocks: blockRows.map((b) => resolveBlock(b, mediaByBlock, locale)),
    };
    const list = sectionsByProject.get(section.project_id) ?? [];
    list.push(resolved);
    sectionsByProject.set(section.project_id, list);
  }

  const out = new Map<
    string,
    {
      sections: ResolvedProjectSection[];
      cover: ResolvedProjectMedia | null;
      hero: ResolvedProjectMedia | null;
    }
  >();

  for (const projectId of publishedIds) {
    const coverRow = coverByProject.get(projectId);
    const heroRow = heroByProject.get(projectId);
    out.set(projectId, {
      sections: sectionsByProject.get(projectId) ?? [],
      cover: coverRow ? resolveMedia(coverRow, locale) : null,
      hero: heroRow ? resolveMedia(heroRow, locale) : null,
    });
  }

  return out;
}