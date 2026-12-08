import { useList, useUpdateMany } from '@refinedev/core';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import type { CategoryRow, ProjectMediaRow, ProjectRow } from '../../content/schema';

import { buildProjectColumns, coverByProject } from './project-columns';
import {
  countMovedRows,
  featuredRankByProject,
  filterByCategory,
  moveRowId,
  sortBySortField,
} from './projects-helpers';
import { ProjectsListView } from './projects-list-view';
import { SkeletonTable } from '../kit/skeleton-table';
import { projectsText } from './projects-text';

export function ProjectsTab() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const listQuery = searchParams.toString();

  const projectsQuery = useList<ProjectRow>({ resource: 'project', pagination: { mode: 'off' } });
  const categoriesQuery = useList<CategoryRow>({ resource: 'category', pagination: { mode: 'off' } });
  const coversQuery = useList<ProjectMediaRow>({
    resource: 'project_media',
    pagination: { mode: 'off' },
    filters: [{ field: 'slot', operator: 'eq', value: 'cover' }],
  });
  const { mutate: updateMany, mutation: updateManyMutation } = useUpdateMany();
  const savingOrder = updateManyMutation.isPending;

  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [reorderMode, setReorderMode] = useState(false);
  const [order, setOrder] = useState<string[]>([]);
  const [baseOrder, setBaseOrder] = useState<string[]>([]);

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
  const covers = useMemo(
    () => coverByProject(coversQuery.result.data ?? []),
    [coversQuery.result.data],
  );
  const featuredRanks = useMemo(() => featuredRankByProject(allProjects), [allProjects]);
  const columns = useMemo(
    () =>
      buildProjectColumns(categories, covers, featuredRanks, (id) => {
        navigate(`/admin/projects/${id}`, { state: { listQuery } });
      }),
    [categories, covers, featuredRanks, listQuery, navigate],
  );
  const movedCount = countMovedRows(baseOrder, order);

  if (projectsQuery.query.isLoading || categoriesQuery.query.isLoading) {
    return <SkeletonTable label={projectsText.loading} columns={5} rows={6} />;
  }
  if (projectsQuery.query.isError || categoriesQuery.query.isError) {
    return <p className="note" role="alert">{projectsText.loadError}</p>;
  }

  const startReorder = () => {
    const ids = allProjects.map((p) => p.id);
    setBaseOrder(ids);
    setOrder(ids);
    setReorderMode(true);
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

  return (
    <ProjectsListView
      rows={filtered}
      allRows={allProjects}
      columns={columns}
      categories={categories}
      categoryFilter={categoryFilter}
      onCategoryFilter={setCategoryFilter}
      onStartReorder={startReorder}
      onSelect={(id) => navigate(`/admin/projects/${id}`, { state: { listQuery } })}
      onNew={() => navigate('/admin/projects/new', { state: { listQuery } })}
      listEmpty={allProjects.length === 0}
      reorder={{
        active: reorderMode,
        order,
        movedCount,
        saving: savingOrder,
        onMoveRow: (id, delta) => setOrder((prev) => moveRowId(prev, id, delta)),
        onCancel: cancelReorder,
        onSave: () => void saveOrder(),
      }}
    />
  );
}