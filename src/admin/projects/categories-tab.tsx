import { useList, useUpdateMany } from '@refinedev/core';
import { useCallback, useMemo, useState } from 'react';

import type { CategoryRow, ProjectRow } from '../../content/schema';
import { ListDetailLayout } from '../kit/list-detail-layout';

import { buildCategoryColumns } from './project-columns';
import { projectCountByCategory, sortBySortField } from './projects-helpers';
import { CategoriesListView } from './categories-list-view';
import { CategoryCreateForm } from './category-create-form';
import { CategoryForm } from './category-form';
import { RecordDialog } from '../kit/record-dialog';
import { SkeletonTable } from '../kit/skeleton-table';
import { projectsText } from './projects-text';

export function CategoriesTab() {
  const categoriesQuery = useList<CategoryRow>({ resource: 'category', pagination: { mode: 'off' } });
  const projectsQuery = useList<ProjectRow>({ resource: 'project', pagination: { mode: 'off' } });
  const { mutate: updateMany } = useUpdateMany();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const projects = useMemo(
    () => projectsQuery.result.data ?? [],
    [projectsQuery.result.data],
  );
  const categories = useMemo(
    () => sortBySortField(categoriesQuery.result.data ?? []),
    [categoriesQuery.result.data],
  );
  const publishedCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const cat of categories) {
      map.set(cat.id, projectCountByCategory(projects, cat.id, true));
    }
    return map;
  }, [categories, projects]);
  const columns = useMemo(() => buildCategoryColumns(publishedCounts), [publishedCounts]);
  const nextSort = (categories.at(-1)?.sort ?? 0) + 1;

  const persistCategoryOrder = useCallback(
    (ids: string[]) => {
      void Promise.all(
        ids.map((id, index) =>
          updateMany({ resource: 'category', ids: [id], values: { sort: index + 1 } }),
        ),
      );
    },
    [updateMany],
  );

  if (categoriesQuery.query.isLoading) {
    return <SkeletonTable label={projectsText.loading} columns={3} rows={4} />;
  }
  if (categoriesQuery.query.isError) {
    return <p className="note" role="alert">{projectsText.loadError}</p>;
  }

  return (
    <>
      <ListDetailLayout
        list={
          <CategoriesListView
            rows={categories}
            columns={columns}
            onSelect={setSelectedId}
            selectedId={selectedId}
            onNew={() => setCreateOpen(true)}
            onReorderIds={persistCategoryOrder}
            empty={categories.length === 0}
          />
        }
        detail={
          selectedId ? (
            <CategoryForm
              categoryId={selectedId}
              projects={projects}
              onDeleted={() => setSelectedId(null)}
            />
          ) : null
        }
        detailTitle={categories.find((c) => c.id === selectedId)?.label.en}
        onCloseDetail={() => setSelectedId(null)}
      />
      <RecordDialog
        open={createOpen}
        title={projectsText.newCategory}
        onClose={() => setCreateOpen(false)}
      >
        <CategoryCreateForm nextSort={nextSort} onCreated={() => setCreateOpen(false)} />
      </RecordDialog>
    </>
  );
}