import { useList } from '@refinedev/core';
import { useMemo } from 'react';

import type {
  ProjectBlockRow,
  ProjectMediaRow,
  ProjectSectionRow,
} from '../../content/schema';

export function useProjectPageRows(projectId: string) {
  const sectionsQuery = useList<ProjectSectionRow>({
    resource: 'project_section',
    pagination: { mode: 'off' },
    filters: [{ field: 'project_id', operator: 'eq', value: projectId }],
    queryOptions: { enabled: Boolean(projectId) },
  });

  const mediaQuery = useList<ProjectMediaRow>({
    resource: 'project_media',
    pagination: { mode: 'off' },
    filters: [{ field: 'project_id', operator: 'eq', value: projectId }],
    queryOptions: { enabled: Boolean(projectId) },
  });

  const sectionIds = useMemo(
    () => (sectionsQuery.query.data?.data ?? []).map((row) => row.id),
    [sectionsQuery.query.data?.data],
  );

  const blocksQuery = useList<ProjectBlockRow>({
    resource: 'project_block',
    pagination: { mode: 'off' },
    filters:
      sectionIds.length > 0
        ? [{ field: 'section_id', operator: 'in', value: sectionIds }]
        : undefined,
    queryOptions: { enabled: sectionIds.length > 0 },
  });

  const loading =
    sectionsQuery.query.isLoading ||
    mediaQuery.query.isLoading ||
    (sectionIds.length > 0 && blocksQuery.query.isLoading);

  return {
    sections: sectionsQuery.query.data?.data ?? [],
    blocks: blocksQuery.query.data?.data ?? [],
    media: mediaQuery.query.data?.data ?? [],
    loading,
  };
}