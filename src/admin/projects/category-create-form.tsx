import { useCreate } from '@refinedev/core';
import { useState } from 'react';

import type { CategoryRow } from '../../content/schema';
import { categoryRowSchema } from '../../content/schema';
import { zodErrorsByPath } from '../kit/zod-form-errors';

import { newCategoryDraft } from './project-defaults';
import { CategoryFormView } from './category-form-view';

type CategoryCreateFormProps = {
  nextSort: number;
  onCreated: () => void;
};

export function CategoryCreateForm({ nextSort, onCreated }: CategoryCreateFormProps) {
  const [draft, setDraft] = useState<CategoryRow>(() => newCategoryDraft(nextSort));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { mutate: createRow, mutation: createMutation } = useCreate();
  const isPending = createMutation.isPending;

  const setField = (path: string, value: unknown) => {
    setDraft((prev) => {
      if (path === 'label') return { ...prev, label: value as CategoryRow['label'] };
      return { ...prev, [path]: value } as CategoryRow;
    });
    setErrors((prev) => {
      if (!prev[path]) return prev;
      const copy = { ...prev };
      delete copy[path];
      return copy;
    });
  };

  const onSave = () => {
    const parsed = categoryRowSchema.safeParse(draft);
    if (!parsed.success) {
      setErrors(zodErrorsByPath(parsed.error));
      return;
    }
    setErrors({});
    createRow({ resource: 'category', values: parsed.data }, { onSuccess: () => onCreated() });
  };

  return (
    <CategoryFormView
      draft={draft}
      errors={errors}
      saving={isPending}
      publishedProjectCount={0}
      totalProjectCount={0}
      onField={setField}
      onSave={onSave}
      onDiscard={() => setDraft(newCategoryDraft(nextSort))}
      onDelete={() => {}}
    />
  );
}