import { useMemo, useState } from 'react';

import type {
  CategoryRow,
  ProjectBlockRow,
  ProjectMediaRow,
  ProjectMediaSlot,
  ProjectRow,
  ProjectSectionRow,
} from '../../content/schema';
import type { PageRowsDraft } from '../sections/page-rows-save';
import type { useProjectPreviewDraftState } from './editor/preview/use-project-preview-draft-state';
import type { SlotMediaState } from './project-form-media-slot';

import { ProjectEditorPreview } from './editor/project-editor-preview';
import type { PublishCheckFailure } from './publish-checks';
import { ProjectMediaPanel } from '../media-library/usage/project-media-panel';
import { ProjectFormEditorTabs, type ProjectEditorTab } from './project-form-editor-tabs';
import { EditorHeaderActions, EditorTitle } from './project-form-view-parts';
import {
  ProjectFormBasicsPanel,
  ProjectFormCardPanel,
  ProjectFormPagePanel,
} from './project-form-tab-panels';
import { projectsText } from './projects-text';

export type ProjectFormViewProps = {
  draft: ProjectRow;
  categories: CategoryRow[];
  errors: Record<string, string>;
  metricsText: string;
  metricsError: string | null;
  saving: boolean;
  dirty: boolean;
  backHref: string;
  metaLine?: string;
  publishFailures: PublishCheckFailure[];
  saveBlockedByPublish: boolean;
  publishedToggleDisabled: boolean;
  onField: (path: string, value: unknown) => void;
  onMetricsText: (value: string) => void;
  onPublishedChange: (value: boolean) => void;
  onSave: () => void;
  media: ProjectMediaRow[];
  sections: ProjectSectionRow[];
  blocks: ProjectBlockRow[];
  pageRowsLoading?: boolean;
  onMediaState: (slot: ProjectMediaSlot, state: SlotMediaState) => void;
  onPageDraft?: (draft: PageRowsDraft) => void;
  onBlockMediaState?: (blockId: string, states: SlotMediaState[]) => void;
  onBlockMediaClear?: (blockId: string) => void;
  mediaDisabled?: boolean;
  mediaSaveError?: string | null;
  previewDraft?: ReturnType<typeof useProjectPreviewDraftState>;
};

function tabMarks(failures: PublishCheckFailure[]): Partial<Record<ProjectEditorTab, boolean>> {
  const marks: Partial<Record<ProjectEditorTab, boolean>> = {};
  for (const failure of failures) {
    marks[failure.place.tab] = true;
  }
  return marks;
}

export function ProjectFormView({
  draft,
  categories,
  errors,
  metricsText,
  metricsError,
  saving,
  dirty,
  backHref,
  metaLine,
  publishFailures,
  saveBlockedByPublish,
  publishedToggleDisabled,
  onField,
  onMetricsText,
  onPublishedChange,
  onSave,
  media,
  sections,
  blocks,
  pageRowsLoading,
  onMediaState,
  onPageDraft,
  onBlockMediaState,
  onBlockMediaClear,
  mediaDisabled,
  mediaSaveError,
  previewDraft,
}: ProjectFormViewProps) {
  const [editorTab, setEditorTab] = useState<ProjectEditorTab>('page');
  const markedTabs = useMemo(() => tabMarks(publishFailures), [publishFailures]);

  const focusTab = (tab: ProjectEditorTab) => {
    setEditorTab(tab);
    document.getElementById(`project-editor-tab-${tab}`)?.focus();
  };

  const publishHint = publishedToggleDisabled
    ? projectsText.publishChecks.publishBlockedOn
    : saveBlockedByPublish
      ? projectsText.publishChecks.publishBlockedSave
      : null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <header className="adm-top">
        <EditorTitle draft={draft} media={media} backHref={backHref} metaLine={metaLine} />
        <EditorHeaderActions
          draft={draft}
          dirty={dirty}
          saving={saving}
          saveDisabled={saveBlockedByPublish}
          publishedToggleDisabled={publishedToggleDisabled}
          publishHint={publishHint}
          onPublishedChange={onPublishedChange}
        />
      </header>
      {mediaSaveError ? (
        <p className="note note--bad" role="alert">
          {mediaSaveError}
        </p>
      ) : null}
      <div className="editor">
        <div>
          <ProjectFormEditorTabs active={editorTab} marked={markedTabs} onSelect={setEditorTab} />
          {editorTab === 'basics' ? (
            <div id="project-editor-panel-basics" role="tabpanel" aria-labelledby="project-editor-tab-basics">
              <ProjectFormBasicsPanel
                draft={draft}
                categories={categories}
                errors={errors}
                metricsText={metricsText}
                metricsError={metricsError}
                saving={saving || saveBlockedByPublish}
                onField={onField}
                onMetricsText={onMetricsText}
              />
            </div>
          ) : null}
          {editorTab === 'card' ? (
            <div id="project-editor-panel-card" role="tabpanel" aria-labelledby="project-editor-tab-card">
              <ProjectFormCardPanel
                draft={draft}
                errors={errors}
                onField={onField}
                projectId={draft.id}
                media={media}
                onMediaState={onMediaState}
                mediaDisabled={mediaDisabled}
              />
            </div>
          ) : null}
          {editorTab === 'page' ? (
            <div id="project-editor-panel-page" role="tabpanel" aria-labelledby="project-editor-tab-page">
              <ProjectFormPagePanel
                projectId={draft.id}
                sections={sections}
                blocks={blocks}
                media={media}
                onMediaState={onMediaState}
                onPageDraft={onPageDraft}
                onBlockMediaState={onBlockMediaState}
                onBlockMediaClear={onBlockMediaClear}
                mediaDisabled={mediaDisabled}
                pageLoading={pageRowsLoading}
              />
            </div>
          ) : null}
          <ProjectMediaPanel projectId={draft.id} savedKey={media.map((row) => `${row.id}:${row.path}`).join('|')} />
        </div>
        <aside className="editor__preview">
          <ProjectEditorPreview
            failures={publishFailures}
            onFocusTab={focusTab}
            draft={draft}
            categories={categories}
            sections={sections}
            blocks={blocks}
            savedMedia={media}
            pageDraft={previewDraft?.pageDraft ?? null}
            mediaSlots={previewDraft?.mediaSlots}
            blockMedia={previewDraft?.blockMedia}
          />
        </aside>
      </div>
    </form>
  );
}