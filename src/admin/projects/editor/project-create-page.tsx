import { useList } from '@refinedev/core';
import { useMemo } from 'react';
import { useNavigate } from 'react-router';

import type { CategoryRow, ProjectRow } from '../../../content/schema';

import { ProjectCreateForm } from '../project-create-form';
import { sortBySortField } from '../projects-helpers';
import { SkeletonForm } from '../../kit/skeleton-form';
import { projectsText } from '../projects-text';

export function ProjectCreatePage() {
  const navigate = useNavigate();
  const projectsQuery = useList<ProjectRow>({ resource: 'project', pagination: { mode: 'off' } });
  const categoriesQuery = useList<CategoryRow>({ resource: 'category', pagination: { mode: 'off' } });

  const categories = useMemo(
    () => categoriesQuery.result.data ?? [],
    [categoriesQuery.result.data],
  );
  const allProjects = useMemo(
    () => sortBySortField(projectsQuery.result.data ?? []),
    [projectsQuery.result.data],
  );
  const nextSort = (allProjects.at(-1)?.sort ?? 0) + 1;

  if (projectsQuery.query.isLoading || categoriesQuery.query.isLoading) {
    return <SkeletonForm label={projectsText.loading} fields={8} />;
  }

  return (
    <ProjectCreateForm
      categories={categories}
      nextSort={nextSort}
      totalProjects={allProjects.length + 1}
      backHref="/admin/projects"
      onCreated={(createdId) =>
        navigate(`/admin/projects/${createdId}`, { replace: true, state: { listQuery: '' } })
      }
    />
  );
}