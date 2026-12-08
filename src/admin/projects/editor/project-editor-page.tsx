import { useList } from '@refinedev/core';
import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

import type { CategoryRow, ProjectRow } from '../../../content/schema';

import { categoryLabel, featuredRankByProject, sortBySortField } from '../projects-helpers';
import { ProjectForm } from '../project-form';
import { SkeletonForm } from '../../kit/skeleton-form';
import { projectsText } from '../projects-text';

import { formatProjectEditorMeta } from './project-editor-meta';

type ListNavState = { listQuery?: string };

export function ProjectEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const listQuery = (location.state as ListNavState | null)?.listQuery;
  const backHref = listQuery ? `/admin/projects?${listQuery}` : '/admin/projects';

  const projectsQuery = useList<ProjectRow>({ resource: 'project', pagination: { mode: 'off' } });
  const categoriesQuery = useList<CategoryRow>({ resource: 'category', pagination: { mode: 'off' } });

  const projects = useMemo(
    () => sortBySortField(projectsQuery.result.data ?? []),
    [projectsQuery.result.data],
  );
  const categories = useMemo(
    () => categoriesQuery.result.data ?? [],
    [categoriesQuery.result.data],
  );
  const featuredRanks = useMemo(() => featuredRankByProject(projects), [projects]);

  if (!id) {
    return null;
  }

  if (projectsQuery.query.isLoading || categoriesQuery.query.isLoading) {
    return <SkeletonForm label={projectsText.loading} fields={8} />;
  }

  const draft = projects.find((p) => p.id === id);
  if (!draft) {
    return (
      <p className="note" role="alert">
        {projectsText.editorMissing}
      </p>
    );
  }

  const metaLine = formatProjectEditorMeta({
    draft,
    totalProjects: projects.length,
    categoryLabel: categoryLabel(categories, draft.category_id),
    featuredRank: featuredRanks.get(draft.id) ?? null,
  });

  return (
    <ProjectForm
      projectId={id}
      categories={categories}
      backHref={backHref}
      metaLine={metaLine}
      onDeleted={() => navigate(backHref)}
    />
  );
}