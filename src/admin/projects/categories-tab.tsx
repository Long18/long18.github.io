import { useList } from '@refinedev/core';
import { useMemo, useState } from 'react';

import type { CategoryRow, ProjectRow } from '../../content/schema';
import { ListDetailLayout } from '../kit/list-detail-layout';

import { buildCategoryColumns } from './project-columns';
import { projectCountByCategory, sortBySortField } from './projects-helpers';
import { CategoriesListView } from './categories-list-view';
import { CategoryCreateForm } from './category-create-form';
import { CategoryForm } from './category-form';
import { RecordDialog } from '../kit/record-dialog';
import { projectsText } from './projects-text';

export function CategoriesTab() {
  const categoriesQuery = useList<CategoryRow>({ resource: 'category', pagination: { mode: 'off' } });
  const projectsQuery = useList<ProjectRow>({ resource: 'project', pagination: { mode: 'off' } });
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

  if (categoriesQuery.query.isLoading) {
    return <p className="text-sm text-zinc-400">{projectsText.loading}</p>;
  }
  if (categoriesQuery.query.isError) {
    return <p className="text-sm text-red-400">{projectsText.loadError}</p>;
  }

  return (
    <>
      <ListDetailLayout
        list={
          <CategoriesListView
            rows={categories}
            columns={columns}
            onSelect={setSelectedId}
            onNew={() => setCreateOpen(true)}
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