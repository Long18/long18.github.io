import { useDelete, useUpdate } from '@refinedev/core';
import { useCallback, useState } from 'react';

import type { CategoryRow, ProjectRow } from '../../content/schema';
import { categoryRowSchema } from '../../content/schema';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { zodErrorsByPath } from '../kit/zod-form-errors';
import { useZodForm } from '../kit/use-zod-form';

import { projectCountByCategory } from './projects-helpers';
import { CategoryFormView } from './category-form-view';
import { projectsText } from './projects-text';

type CategoryFormProps = {
  categoryId: string;
  projects: ProjectRow[];
  onDeleted: () => void;
};

type ConfirmKind = 'unpublish' | 'delete' | 'blocked' | null;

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
    if (!draft) return;
    const count = projectCountByCategory(projects, draft.id, false);
    if (count > 0) {
      setConfirm('blocked');
      return;
    }
    setConfirm(draft.published ? 'unpublish' : 'delete');
  };

  const onConfirm = () => {
    if (!draft) return;
    if (confirm === 'blocked') return;
    if (confirm === 'unpublish') {
      updateRow({ resource: 'category', id: draft.id, values: { published: false } });
      return;
    }
    if (confirm === 'delete') {
      deleteRow({ resource: 'category', id: draft.id }, { onSuccess: () => onDeleted() });
    }
  };

  if (!draft) {
    return <p className="text-sm text-zinc-400">{projectsText.loading}</p>;
  }

  return (
    <>
      <CategoryFormView
        draft={draft}
        errors={{ ...errors, ...saveErrors }}
        saving={formLoading || updatePending}
        onField={setField}
        onSave={onSave}
        onDiscard={discard}
        onDelete={onDelete}
      />
      <ConfirmDialog
        open={confirm !== null}
        title={
          confirm === 'blocked'
            ? projectsText.delete
            : confirm === 'unpublish'
              ? projectsText.confirmUnpublishTitle
              : projectsText.confirmDeleteTitle
        }
        message={
          confirm === 'blocked'
            ? projectsText.categoryHasProjects
            : confirm === 'unpublish'
              ? projectsText.confirmUnpublishBody
              : projectsText.confirmDeleteBody
        }
        onConfirm={onConfirm}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}