import { useList } from '@refinedev/core';
import { useMemo } from 'react';

import type { RefOption } from './stage-content-row-view';
import { refRecordLabel, STAGE_REF_TABLES } from './story-helpers';

export function useStageRefOptions(): Record<string, RefOption[]> {
  const profile = useList<{ id: string } & Record<string, unknown>>({
    resource: 'profile',
    pagination: { mode: 'off' },
  });
  const experience = useList<{ id: string } & Record<string, unknown>>({
    resource: 'experience',
    pagination: { mode: 'off' },
  });
  const education = useList<{ id: string } & Record<string, unknown>>({
    resource: 'education',
    pagination: { mode: 'off' },
  });
  const skill = useList<{ id: string } & Record<string, unknown>>({
    resource: 'skill',
    pagination: { mode: 'off' },
  });
  const category = useList<{ id: string } & Record<string, unknown>>({
    resource: 'category',
    pagination: { mode: 'off' },
  });
  const project = useList<{ id: string } & Record<string, unknown>>({
    resource: 'project',
    pagination: { mode: 'off' },
  });

  const byTable = useMemo(
    () => ({
      profile: profile.query.data?.data ?? [],
      experience: experience.query.data?.data ?? [],
      education: education.query.data?.data ?? [],
      skill: skill.query.data?.data ?? [],
      category: category.query.data?.data ?? [],
      project: project.query.data?.data ?? [],
    }),
    [
      profile.query.data?.data,
      experience.query.data?.data,
      education.query.data?.data,
      skill.query.data?.data,
      category.query.data?.data,
      project.query.data?.data,
    ],
  );

  return useMemo(() => {
    const map: Record<string, RefOption[]> = {};
    for (const table of STAGE_REF_TABLES) {
      const data = byTable[table] ?? [];
      map[table] = data.map((row) => ({ id: row.id, label: refRecordLabel(table, row) }));
    }
    return map;
  }, [byTable]);
}