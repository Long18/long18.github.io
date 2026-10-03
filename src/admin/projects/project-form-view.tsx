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
import type { SlotMediaState } from './project-form-media-slot';

import type { PublishCheckFailure } from './publish-checks';
import { ProjectFormEditorTabs, type ProjectEditorTab } from './project-form-editor-tabs';
import { ProjectFormPublishFailures } from './project-form-publish-failures';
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
  publishFailures: PublishCheckFailure[];
  saveBlockedByPublish: boolean;
  publishedToggleDisabled: boolean;
  onField: (path: string, value: unknown) => void;
  onMetricsText: (value: string) => void;
  onPublishedChange: (value: boolean) => void;
  onSave: () => void;
  onDiscard: () => void;
  onDelete: () => void;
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
  publishFailures,
  saveBlockedByPublish,
  publishedToggleDisabled,
  onField,
  onMetricsText,
  onPublishedChange,
  onSave,
  onDiscard,
  onDelete,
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
}: ProjectFormViewProps) {
  const [editorTab, setEditorTab] = useState<ProjectEditorTab>('basics');
  const markedTabs = useMemo(() => tabMarks(publishFailures), [publishFailures]);

  const focusTab = (tab: ProjectEditorTab) => {
    setEditorTab(tab);
    document.getElementById(`project-editor-tab-${tab}`)?.focus();
  };

  const publishAside = publishFailures.length > 0 ? (
    <ProjectFormPublishFailures failures={publishFailures} onFocusTab={focusTab} />
  ) : null;

  const publishHint = publishedToggleDisabled
    ? projectsText.publishChecks.publishBlockedOn
    : saveBlockedByPublish
      ? projectsText.publishChecks.publishBlockedSave
      : null;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <ProjectFormEditorTabs active={editorTab} marked={markedTabs} onSelect={setEditorTab} />
      {mediaSaveError ? <p className="text-sm text-red-400">{mediaSaveError}</p> : null}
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
            onDiscard={onDiscard}
            onDelete={onDelete}
          />
        </div>
      ) : null}
      {editorTab === 'card' ? (
        <div id="project-editor-panel-card" role="tabpanel" aria-labelledby="project-editor-tab-card">
          <ProjectFormCardPanel
            draft={draft}
            errors={errors}
            publishedDisabled={publishedToggleDisabled}
            publishHint={publishHint}
            publishAside={publishAside}
            onField={onField}
            onPublishedChange={onPublishedChange}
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
    </form>
  );
}