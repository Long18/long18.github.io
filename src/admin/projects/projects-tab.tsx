import { useList, useUpdateMany } from '@refinedev/core';
import { useMemo, useState } from 'react';

import type { CategoryRow, ProjectRow } from '../../content/schema';
import { ListDetailLayout } from '../kit/list-detail-layout';

import { buildProjectColumns } from './project-columns';
import {
  countMovedRows,
  filterByCategory,
  moveRowId,
  sortBySortField,
} from './projects-helpers';
import { ProjectCreateForm } from './project-create-form';
import { ProjectForm } from './project-form';
import { ProjectsListView } from './projects-list-view';
import { ProjectsReorderView } from './projects-reorder-view';
import { RecordDialog } from '../kit/record-dialog';
import { projectsText } from './projects-text';

export function ProjectsTab() {
  const projectsQuery = useList<ProjectRow>({ resource: 'project', pagination: { mode: 'off' } });
  const categoriesQuery = useList<CategoryRow>({ resource: 'category', pagination: { mode: 'off' } });
  const { mutate: updateMany, mutation: updateManyMutation } = useUpdateMany();
  const savingOrder = updateManyMutation.isPending;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [reorderMode, setReorderMode] = useState(false);
  const [order, setOrder] = useState<string[]>([]);
  const [baseOrder, setBaseOrder] = useState<string[]>([]);
  const [createOpen, setCreateOpen] = useState(false);

  const categories = useMemo(
    () => categoriesQuery.result.data ?? [],
    [categoriesQuery.result.data],
  );
  const allProjects = useMemo(
    () => sortBySortField(projectsQuery.result.data ?? []),
    [projectsQuery.result.data],
  );
  const filtered = useMemo(
    () => filterByCategory(allProjects, categoryFilter),
    [allProjects, categoryFilter],
  );
  const columns = useMemo(() => buildProjectColumns(categories), [categories]);
  const movedCount = countMovedRows(baseOrder, order);
  const nextSort = (allProjects.at(-1)?.sort ?? 0) + 1;

  if (projectsQuery.query.isLoading || categoriesQuery.query.isLoading) {
    return <p className="text-sm text-zinc-400">{projectsText.loading}</p>;
  }
  if (projectsQuery.query.isError || categoriesQuery.query.isError) {
    return <p className="text-sm text-red-400">{projectsText.loadError}</p>;
  }

  const startReorder = () => {
    const ids = allProjects.map((p) => p.id);
    setBaseOrder(ids);
    setOrder(ids);
    setReorderMode(true);
    setSelectedId(null);
  };

  const cancelReorder = () => {
    setReorderMode(false);
    setOrder([]);
    setBaseOrder([]);
  };

  const saveOrder = async () => {
    await Promise.all(
      order.map((id, index) =>
        updateMany({ resource: 'project', ids: [id], values: { sort: index + 1 } }),
      ),
    );
    cancelReorder();
  };

  const list = reorderMode ? (
    <ProjectsReorderView
      rows={allProjects}
      categories={categories}
      order={order}
      movedCount={movedCount}
      saving={savingOrder}
      onMove={(id, delta) => setOrder((prev) => moveRowId(prev, id, delta))}
      onCancel={cancelReorder}
      onSave={() => void saveOrder()}
    />
  ) : (
    <ProjectsListView
      rows={filtered}
      columns={columns}
      categories={categories}
      categoryFilter={categoryFilter}
      onCategoryFilter={setCategoryFilter}
      reorderMode={reorderMode}
      onStartReorder={startReorder}
      onSelect={setSelectedId}
      onNew={() => setCreateOpen(true)}
      listEmpty={allProjects.length === 0}
    />
  );

  return (
    <>
      <ListDetailLayout
        list={list}
        detail={
          selectedId && !reorderMode ? (
            <ProjectForm
              projectId={selectedId}
              categories={categories}
              onDeleted={() => setSelectedId(null)}
            />
          ) : null
        }
        onCloseDetail={() => setSelectedId(null)}
      />
      <RecordDialog
        open={createOpen}
        title={projectsText.newProject}
        onClose={() => setCreateOpen(false)}
      >
        <ProjectCreateForm
          categories={categories}
          nextSort={nextSort}
          onCreated={() => setCreateOpen(false)}
        />
      </RecordDialog>
    </>
  );
}