import { useDelete, useUpdate } from '@refinedev/core';
import { useCallback, useState } from 'react';

import type { CategoryRow, ProjectRow } from '../../content/schema';
import { projectRowSchema } from '../../content/schema';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { zodErrorsByPath } from '../kit/zod-form-errors';
import { useZodForm } from '../kit/use-zod-form';

import { parseMetricsJson } from './projects-helpers';
import { ProjectFormView } from './project-form-view';
import { projectsText } from './projects-text';

type ProjectFormProps = {
  projectId: string;
  categories: CategoryRow[];
  onDeleted: () => void;
};

type ConfirmKind = 'unpublish' | 'delete' | null;

export function ProjectForm({ projectId, categories, onDeleted }: ProjectFormProps) {
  const { draft, errors, setField, discard, formLoading } = useZodForm<ProjectRow>({
    resource: 'project',
    id: projectId,
    schema: projectRowSchema,
  });
  const { mutate: updateRow, mutation: updateMutation } = useUpdate();
  const updatePending = updateMutation.isPending;
  const { mutate: deleteRow } = useDelete();

  const [metricsBindId, setMetricsBindId] = useState('');
  const [metricsText, setMetricsText] = useState('');
  const [metricsError, setMetricsError] = useState<string | null>(null);
  const [saveErrors, setSaveErrors] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState<ConfirmKind>(null);

  if (draft && draft.id !== metricsBindId) {
    setMetricsBindId(draft.id);
    setMetricsText(JSON.stringify(draft.metrics, null, 2));
    setMetricsError(null);
  }

  const onSave = useCallback(() => {
    if (!draft) return;
    const parsed = parseMetricsJson(metricsText);
    if (!parsed.ok) {
      setMetricsError(projectsText.metricsInvalid);
      return;
    }
    setMetricsError(null);
    const merged = { ...draft, metrics: parsed.value };
    const valid = projectRowSchema.safeParse(merged);
    if (!valid.success) {
      setSaveErrors(zodErrorsByPath(valid.error));
      return;
    }
    setSaveErrors({});
    updateRow({ resource: 'project', id: draft.id, values: valid.data });
  }, [draft, metricsText, updateRow]);

  const onDelete = () => {
    if (!draft) return;
    setConfirm(draft.published ? 'unpublish' : 'delete');
  };

  const onConfirmDelete = () => {
    if (!draft) return;
    if (confirm === 'unpublish') {
      updateRow({ resource: 'project', id: draft.id, values: { published: false } });
      return;
    }
    deleteRow(
      { resource: 'project', id: draft.id },
      { onSuccess: () => onDeleted() },
    );
  };

  if (!draft) {
    return <p className="text-sm text-zinc-400">{projectsText.loading}</p>;
  }

  const fieldErrors = { ...errors, ...saveErrors };

  return (
    <>
      <ProjectFormView
        draft={draft}
        categories={categories}
        errors={fieldErrors}
        metricsText={metricsText}
        metricsError={metricsError}
        saving={formLoading || updatePending}
        onField={setField}
        onMetricsText={setMetricsText}
        onSave={onSave}
        onDiscard={discard}
        onDelete={onDelete}
      />
      <ConfirmDialog
        open={confirm !== null}
        title={confirm === 'unpublish' ? projectsText.confirmUnpublishTitle : projectsText.confirmDeleteTitle}
        message={confirm === 'unpublish' ? projectsText.confirmUnpublishBody : projectsText.confirmDeleteBody}
        onConfirm={onConfirmDelete}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}