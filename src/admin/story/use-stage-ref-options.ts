import { useList } from '@refinedev/core';
import { useMemo } from 'react';

import type { CategoryRow, ProfileRow, ProjectMediaRow, ProjectRow, SkillRow } from '../../content/schema';
import type { RefOption } from './stage-content-row-view';
import {
  buildExploreChips,
  buildFeaturedPicks,
  buildStackChips,
  coverByProject,
  primaryProfile,
} from './stage-preview-data';
import { refRecordLabel, STAGE_REF_TABLES } from './story-helpers';

export type StagePreviewBundle = {
  profile: ProfileRow | null;
  featuredPicks: ReturnType<typeof buildFeaturedPicks>;
  stackChips: string[];
  exploreChips: string[];
};

export function useStageRefOptions(): {
  refOptionsByTable: Record<string, RefOption[]>;
  preview: StagePreviewBundle;
} {
  const profile = useList<ProfileRow>({ resource: 'profile', pagination: { mode: 'off' } });
  const experience = useList<Record<string, unknown>>({ resource: 'experience', pagination: { mode: 'off' } });
  const education = useList<Record<string, unknown>>({ resource: 'education', pagination: { mode: 'off' } });
  const skill = useList<SkillRow>({ resource: 'skill', pagination: { mode: 'off' } });
  const category = useList<CategoryRow>({ resource: 'category', pagination: { mode: 'off' } });
  const project = useList<ProjectRow>({ resource: 'project', pagination: { mode: 'off' } });
  const media = useList<ProjectMediaRow>({
    resource: 'project_media',
    pagination: { mode: 'off' },
    filters: [{ field: 'slot', operator: 'eq', value: 'cover' }],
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

  const refOptionsByTable = useMemo(() => {
    const map: Record<string, RefOption[]> = {};
    for (const table of STAGE_REF_TABLES) {
      const data = byTable[table as keyof typeof byTable] ?? [];
      map[table] = data.map((row) => {
        const record = row as Record<string, unknown>;
        if (table === 'experience') {
          const role = record.role as { en?: string } | undefined;
          return {
            id: String(record.id),
            label: String(record.company ?? ''),
            role: role?.en,
            startedOn: String(record.started_on ?? ''),
            endedOn: (record.ended_on as string | null) ?? null,
          };
        }
        if (table === 'education') {
          const degree = record.degree as { en?: string } | undefined;
          return {
            id: String(record.id),
            label: String(record.school ?? ''),
            role: degree?.en,
            startedOn: String(record.started_on ?? ''),
            endedOn: (record.ended_on as string | null) ?? null,
          };
        }
        return {
          id: String(record.id),
          label: refRecordLabel(table, record),
        };
      });
    }
    return map;
  }, [byTable]);

  const preview = useMemo((): StagePreviewBundle => {
    const projects = byTable.project as ProjectRow[];
    const skills = byTable.skill as SkillRow[];
    const categories = byTable.category as CategoryRow[];
    const profiles = byTable.profile as ProfileRow[];
    const covers = coverByProject(media.query.data?.data ?? []);
    return {
      profile: primaryProfile(profiles),
      featuredPicks: buildFeaturedPicks(projects, covers),
      stackChips: buildStackChips(skills),
      exploreChips: buildExploreChips(projects, categories),
    };
  }, [byTable, media.query.data?.data]);

  return { refOptionsByTable, preview };
}