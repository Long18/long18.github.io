import { buildSnapshot } from '../../../../content/snapshot/build-snapshot';
import type { ContentSnapshot } from '../../../../content/snapshot/snapshot-types';
import type { SnapshotLocale } from '../../../../content/snapshot/resolve-i18n';
import type {
  CategoryRow,
  ProfileRow,
  ProjectMediaRow,
  ProjectRow,
} from '../../../../content/schema';
import type { PlainPage } from '../../../../plain/plain-page-list';
import type { PageRowsDraft } from '../../../sections/page-rows-save';
import type { SlotMediaState } from '../../project-form-media-slot';
import { mergePreviewMedia } from './merge-preview-media';

export type PreviewMode = 'page' | 'showcase' | 'grid' | 'deck';

export type EditorPreviewInput = {
  locale: SnapshotLocale;
  mode: PreviewMode;
  draft: ProjectRow;
  projects: ProjectRow[];
  categories: CategoryRow[];
  profile: ProfileRow;
  pageDraft: PageRowsDraft;
  savedMedia: ProjectMediaRow[];
  mediaSlots?: Partial<Record<'cover' | 'hero', SlotMediaState>>;
  blockMedia?: Record<string, SlotMediaState[]>;
};

function worksSearch(mode: PreviewMode): string | undefined {
  if (mode === 'showcase') return '';
  if (mode === 'grid') return '?layout=grid';
  if (mode === 'deck') return '?layout=deck';
  return undefined;
}

export function editorPreviewPageProps(
  input: EditorPreviewInput,
): { page: PlainPage; snapshot: ContentSnapshot; search?: string } | null {
  if (!input.profile) return null;

  const previewProject: ProjectRow = { ...input.draft, published: true };
  const projects = input.projects.map((row) =>
    row.id === input.draft.id ? previewProject : row,
  );
  const media = mergePreviewMedia(
    input.savedMedia,
    input.draft.id,
    input.mediaSlots,
    input.blockMedia,
  );

  const snapshot = buildSnapshot(
    {
      profile: [input.profile],
      experience: [],
      education: [],
      skill: [],
      category: input.categories,
      project: projects,
      project_section: input.pageDraft.sections,
      project_block: input.pageDraft.blocks,
      project_media: media,
      stage_content: [],
      site_text: [],
      explore_map: [],
      explore_map_pins: [],
      xp_rule: [],
      xp_level: [],
      game_setting: [],
    },
    input.locale,
  );

  const prefix = input.locale === 'vi' ? '/vi' : '';
  if (input.mode === 'page') {
    const slug = input.draft.slug?.trim() || 'draft';
    return {
      page: { path: `${prefix}/projects/${slug}/`, locale: input.locale, routeId: 'project', slug },
      snapshot,
    };
  }

  return {
    page: { path: `${prefix}/projects/`, locale: input.locale, routeId: 'projects' },
    snapshot,
    search: worksSearch(input.mode),
  };
}