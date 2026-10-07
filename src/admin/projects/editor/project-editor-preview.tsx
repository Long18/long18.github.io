import { useState } from 'react';

import type {
  CategoryRow,
  ProjectBlockRow,
  ProjectMediaRow,
  ProjectRow,
  ProjectSectionRow,
} from '../../../content/schema';
import type { PageRowsDraft } from '../../sections/page-rows-save';
import { ProjectFormPublishFailures } from '../project-form-publish-failures';
import type { PublishCheckFailure } from '../publish-checks';
import type { ProjectEditorTab } from '../project-form-editor-tabs';
import { projectsText } from '../projects-text';
import type { SlotMediaState } from '../project-form-media-slot';
import type { PreviewMode } from './preview/draft-page-props';
import { ProjectPreviewLive } from './preview/project-preview-live';
import type { PreviewLocale } from './preview/preview-text';
import { previewText } from './preview/preview-text';

export type ProjectEditorPreviewProps = {
  failures: PublishCheckFailure[];
  onFocusTab: (tab: ProjectEditorTab) => void;
  draft: ProjectRow;
  categories: CategoryRow[];
  sections: ProjectSectionRow[];
  blocks: ProjectBlockRow[];
  savedMedia: ProjectMediaRow[];
  pageDraft: PageRowsDraft | null;
  mediaSlots?: Partial<Record<'cover' | 'hero', SlotMediaState>>;
  blockMedia?: Record<string, SlotMediaState[]>;
};

export function ProjectEditorPreview({
  failures,
  onFocusTab,
  draft,
  categories,
  sections,
  blocks,
  savedMedia,
  pageDraft,
  mediaSlots,
  blockMedia,
}: ProjectEditorPreviewProps) {
  const [mode, setMode] = useState<PreviewMode>('page');
  const [locale, setLocale] = useState<PreviewLocale>('en');

  return (
    <>
      <section className="card">
        <div className="card__head">
          <div className="seg" data-single data-preview-mode aria-label={previewText.modeLabel}>
            {(['page', 'showcase', 'grid', 'deck'] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
              >
                {previewText[value]}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="muted preview-lang"
            aria-label={previewText.localeToggle}
            onClick={() => setLocale((value) => (value === 'en' ? 'vi' : 'en'))}
          >
            {previewText.draftLabel(locale)}
          </button>
        </div>
        <ProjectPreviewLive
          draft={draft}
          categories={categories}
          sections={sections}
          blocks={blocks}
          savedMedia={savedMedia}
          pageDraft={pageDraft}
          mediaSlots={mediaSlots}
          blockMedia={blockMedia}
          mode={mode}
          locale={locale}
        />
      </section>
      <section className="card">
        <div className="card__head">
          <h2>{projectsText.publishChecks.title}</h2>
        </div>
        <div className="card__body">
          <ProjectFormPublishFailures failures={failures} onFocusTab={onFocusTab} />
        </div>
      </section>
    </>
  );
}