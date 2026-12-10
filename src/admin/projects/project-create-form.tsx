import { useCreate } from '@refinedev/core';
import { useMemo, useState } from 'react';

import type { CategoryRow, ProjectRow } from '../../content/schema';
import { projectRowSchema } from '../../content/schema';
import { zodErrorsByPath } from '../kit/zod-form-errors';

import { categoryLabel } from './projects-helpers';
import { newProjectDraft } from './project-defaults';
import { formatProjectEditorMeta } from './editor/project-editor-meta';
import { parseMetricsJson } from './projects-helpers';
import { ProjectFormView } from './project-form-view';
import { projectsText } from './projects-text';

type ProjectCreateFormProps = {
  categories: CategoryRow[];
  nextSort: number;
  totalProjects: number;
  backHref: string;
  onCreated: (id: string) => void;
};

export function ProjectCreateForm({
  categories,
  nextSort,
  totalProjects,
  backHref,
  onCreated,
}: ProjectCreateFormProps) {
  const [draft, setDraft] = useState<ProjectRow>(() => newProjectDraft(categories, nextSort));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [metricsText, setMetricsText] = useState(() => JSON.stringify(draft.metrics, null, 2));
  const [metricsError, setMetricsError] = useState<string | null>(null);
  const { mutate: createRow, mutation: createMutation } = useCreate();
  const isPending = createMutation.isPending;
  const dirty = useMemo(() => true, []);

  const metaLine = formatProjectEditorMeta({
    draft,
    totalProjects,
    categoryLabel: categoryLabel(categories, draft.category_id),
    featuredRank: null,
  });

  const setField = (path: string, value: unknown) => {
    const next = structuredClone(draft) as ProjectRow;
    const parts = path.split('.');
    let cursor: Record<string, unknown> = next;
    for (let i = 0; i < parts.length - 1; i++) {
      cursor = cursor[parts[i]!] as Record<string, unknown>;
    }
    cursor[parts.at(-1)!] = value;
    setDraft(next);
    setErrors((prev) => {
      if (!prev[path]) return prev;
      const copy = { ...prev };
      delete copy[path];
      return copy;
    });
  };

  const onSave = () => {
    const metrics = parseMetricsJson(metricsText);
    if (!metrics.ok) {
      setMetricsError(projectsText.metricsInvalid);
      return;
    }
    setMetricsError(null);
    const merged = { ...draft, metrics: metrics.value };
    const parsed = projectRowSchema.safeParse(merged);
    if (!parsed.success) {
      setErrors(zodErrorsByPath(parsed.error));
      return;
    }
    setErrors({});
    createRow(
      { resource: 'project', values: parsed.data },
      {
        onSuccess: (result) => {
          const id = String(result.data.id ?? parsed.data.id);
          onCreated(id);
        },
      },
    );
  };

  return (
    <ProjectFormView
      draft={draft}
      categories={categories}
      errors={errors}
      metricsText={metricsText}
      metricsError={metricsError}
      saving={isPending}
      dirty={dirty}
      backHref={backHref}
      metaLine={metaLine}
      publishFailures={[]}
      saveBlockedByPublish={false}
      publishedToggleDisabled={false}
      media={[]}
      sections={[]}
      blocks={[]}
      onMediaState={() => {}}
      onField={setField}
      onMetricsText={(value) => {
        setMetricsText(value);
        const parsed = parseMetricsJson(value);
        if (parsed.ok) setField('metrics', parsed.value);
      }}
      onPublishedChange={(v) => setField('published', v)}
      onSave={onSave}
    />
  );
}