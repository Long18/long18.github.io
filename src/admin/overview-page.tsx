import { useList } from '@refinedev/core';
import { useMemo } from 'react';

import type {
  CategoryRow,
  ExperienceRow,
  ProfileRow,
  ProjectRow,
  SiteTextRow,
  SkillRow,
} from '../content/schema';

import { buildComingSoonItems } from './overview/coming-soon';
import { computeOverviewCounts } from './overview/overview-counts';
import { OverviewContentView } from './overview/overview-content-view';
import { usePublishSite } from './overview/use-publish-site';
import { supabaseClient } from './supabase-client';

export function OverviewPage() {
  const projects = useList<ProjectRow>({ resource: 'project', pagination: { mode: 'off' } });
  const categories = useList<CategoryRow>({ resource: 'category', pagination: { mode: 'off' } });
  const experience = useList<ExperienceRow>({ resource: 'experience', pagination: { mode: 'off' } });
  const skills = useList<SkillRow>({ resource: 'skill', pagination: { mode: 'off' } });
  const siteText = useList<SiteTextRow>({ resource: 'site_text', pagination: { mode: 'off' } });
  const profile = useList<ProfileRow>({ resource: 'profile', pagination: { mode: 'off' } });

  const loading =
    projects.query.isLoading ||
    categories.query.isLoading ||
    experience.query.isLoading ||
    skills.query.isLoading ||
    siteText.query.isLoading ||
    profile.query.isLoading;

  const error =
    projects.query.isError ||
    categories.query.isError ||
    experience.query.isError ||
    skills.query.isError ||
    siteText.query.isError ||
    profile.query.isError;

  const counts = useMemo(
    () =>
      computeOverviewCounts({
        projects: projects.result.data ?? [],
        categories: categories.result.data ?? [],
        experience: experience.result.data ?? [],
        skills: skills.result.data ?? [],
        siteText: siteText.result.data ?? [],
      }),
    [
      projects.result.data,
      categories.result.data,
      experience.result.data,
      skills.result.data,
      siteText.result.data,
    ],
  );

  const comingSoon = useMemo(
    () => buildComingSoonItems(projects.result.data ?? [], profile.result.data ?? []),
    [projects.result.data, profile.result.data],
  );

  const client = supabaseClient!;
  const { publishState, publish } = usePublishSite(client);

  return (
    <OverviewContentView
      loading={loading}
      error={error}
      counts={counts}
      comingSoon={comingSoon}
      publishState={publishState}
      onPublish={publish}
    />
  );
}