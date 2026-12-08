import { useDelete, useUpdate } from '@refinedev/core';
import { useCallback, useState } from 'react';

import type { CategoryRow, ProjectRow } from '../../content/schema';
import { categoryRowSchema } from '../../content/schema';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { zodErrorsByPath } from '../kit/zod-form-errors';
import { useZodForm } from '../kit/use-zod-form';

import { projectCountByCategory } from './projects-helpers';
import { CategoryFormView } from './category-form-view';
import { SkeletonForm } from '../kit/skeleton-form';
import { projectsText } from './projects-text';

type CategoryFormProps = {
  categoryId: string;
  projects: ProjectRow[];
  onDeleted: () => void;
};

type ConfirmKind = 'unpublish' | 'delete' | null;

export function CategoryForm({ categoryId, projects, onDeleted }: CategoryFormProps) {
  const { draft, errors, setField, discard, formLoading } = useZodForm<CategoryRow>({
    resource: 'category',
    id: categoryId,
    schema: categoryRowSchema,
  });
  const { mutate: updateRow, mutation: updateMutation } = useUpdate();
  const updatePending = updateMutation.isPending;
  const { mutate: deleteRow } = useDelete();
  const [saveErrors, setSaveErrors] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState<ConfirmKind>(null);

  const publishedCount = draft
    ? projectCountByCategory(projects, draft.id, true)
    : 0;
  const totalCount = draft ? projectCountByCategory(projects, draft.id, false) : 0;

  const onSave = useCallback(() => {
    if (!draft) return;
    const valid = categoryRowSchema.safeParse(draft);
    if (!valid.success) {
      setSaveErrors(zodErrorsByPath(valid.error));
      return;
    }
    setSaveErrors({});
    updateRow({ resource: 'category', id: draft.id, values: valid.data });
  }, [draft, updateRow]);

  const onDelete = () => {
    if (!draft || totalCount > 0) return;
    setConfirm(draft.published ? 'unpublish' : 'delete');
  };

  const onConfirm = () => {
    if (!draft || confirm === null) return;
    if (confirm === 'unpublish') {
      updateRow({ resource: 'category', id: draft.id, values: { published: false } });
      setConfirm(null);
      return;
    }
    deleteRow({ resource: 'category', id: draft.id }, { onSuccess: () => onDeleted() });
    setConfirm(null);
  };

  if (!draft) {
    return <SkeletonForm label={projectsText.loading} fields={2} />;
  }

  return (
    <>
      <CategoryFormView
        draft={draft}
        errors={{ ...errors, ...saveErrors }}
        saving={formLoading || updatePending}
        publishedProjectCount={publishedCount}
        totalProjectCount={totalCount}
        onField={setField}
        onSave={onSave}
        onDiscard={discard}
        onDelete={onDelete}
      />
      <ConfirmDialog
        open={confirm !== null}
        title={
          confirm === 'unpublish' ? projectsText.confirmUnpublishTitle : projectsText.confirmDeleteTitle
        }
        message={
          confirm === 'unpublish' ? projectsText.confirmUnpublishBody : projectsText.confirmDeleteBody
        }
        onConfirm={onConfirm}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}