import { useMemo, type ReactNode } from 'react';

import { useList } from '@refinedev/core';

import type {
  CategoryRow,
  ProfileRow,
  ProjectBlockRow,
  ProjectMediaRow,
  ProjectRow,
  ProjectSectionRow,
} from '../../../../content/schema';
import { PlainDocument } from '../../../../plain/plain-document';
import type { PageRowsDraft } from '../../../sections/page-rows-save';
import type { SlotMediaState } from '../../project-form-media-slot';
import { editorPreviewPageProps, type PreviewMode } from './draft-page-props';
import type { PreviewLocale } from './preview-text';
import { SkeletonChart } from '../../../kit/skeleton-chart';
import { previewText } from './preview-text';
import { useDebouncedValue } from './use-debounced-value';

import '../../../../styles/project-page.css';
import '../../../../styles/works.css';

export type ProjectPreviewLiveProps = {
  draft: ProjectRow;
  categories: CategoryRow[];
  sections: ProjectSectionRow[];
  blocks: ProjectBlockRow[];
  savedMedia: ProjectMediaRow[];
  pageDraft: PageRowsDraft | null;
  mediaSlots?: Partial<Record<'cover' | 'hero', SlotMediaState>>;
  blockMedia?: Record<string, SlotMediaState[]>;
  mode: PreviewMode;
  locale: PreviewLocale;
};

export function ProjectPreviewLive({
  draft,
  categories,
  sections,
  blocks,
  savedMedia,
  pageDraft,
  mediaSlots,
  blockMedia,
  mode,
  locale,
}: ProjectPreviewLiveProps) {
  const profileQuery = useList<ProfileRow>({ resource: 'profile', pagination: { mode: 'off' } });
  const projectsQuery = useList<ProjectRow>({ resource: 'project', pagination: { mode: 'off' } });

  const pageRows = useMemo(
    (): PageRowsDraft => pageDraft ?? { sections, blocks },
    [blocks, pageDraft, sections],
  );
  const bundle = useMemo(
    () => ({
      draft,
      categories,
      pageRows,
      savedMedia,
      mediaSlots,
      blockMedia,
      projects: projectsQuery.result.data ?? [],
      profile: profileQuery.result.data?.[0] ?? null,
      locale,
      mode,
    }),
    [
      blockMedia,
      categories,
      draft,
      locale,
      mediaSlots,
      mode,
      pageRows,
      profileQuery.result.data,
      projectsQuery.result.data,
      savedMedia,
    ],
  );
  const debounced = useDebouncedValue(bundle);

  const rendered = useMemo(() => {
    if (!debounced.profile || debounced.projects.length === 0) return null;
    return editorPreviewPageProps({
      locale: debounced.locale,
      mode: debounced.mode,
      draft: debounced.draft,
      projects: debounced.projects,
      categories: debounced.categories,
      profile: debounced.profile,
      pageDraft: debounced.pageRows,
      savedMedia: debounced.savedMedia,
      mediaSlots: debounced.mediaSlots,
      blockMedia: debounced.blockMedia,
    });
  }, [debounced]);

  if (profileQuery.query.isLoading || projectsQuery.query.isLoading) {
    return <SkeletonChart label={previewText.loading} />;
  }

  if (!rendered) {
    return <div className="editor__frame editor__frame--live" aria-hidden />;
  }

  return (
    <div className="editor__frame editor__frame--live" title={previewText.frameTitle}>
      <PlainScroll>
        <PlainDocument page={rendered.page} snapshot={rendered.snapshot} search={rendered.search} />
      </PlainScroll>
    </div>
  );
}

function PlainScroll({ children }: { children: ReactNode }) {
  return <div className="editor__plain">{children}</div>;
}