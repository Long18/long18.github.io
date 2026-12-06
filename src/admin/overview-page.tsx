import { useList } from '@refinedev/core';
import { useMemo } from 'react';
import './admin-overview.css';

import type {
  CategoryRow,
  EducationRow,
  ExperienceRow,
  ProfileRow,
  ProjectMediaRow,
  ProjectRow,
  SiteTextRow,
  SkillRow,
} from '../content/schema';

import { coverByProject } from './projects/project-columns';
import { buildComingSoonItems } from './overview/coming-soon';
import { buildEditedSinceCandidates } from './overview/edited-since-build';
import { selectEditedSince } from './overview/edited-since';
import { readLastBuildRequest } from './overview/last-build-store';
import { computeOverviewCounts } from './overview/overview-counts';
import { OverviewContentView } from './overview/overview-content-view';
import { VisitorsView } from './overview/visitors/visitors-view';
import { usePublishSite } from './overview/use-publish-site';
import { supabaseClient } from './supabase-client';

export function OverviewPage() {
  const client = supabaseClient!;
  const {
    publishState,
    publish,
    reset,
    getJobStatusText,
    getStepStatusText,
    formatTime,
    getStepDuration,
  } = usePublishSite(client);

  const projects = useList<ProjectRow>({ resource: 'project', pagination: { mode: 'off' } });
  const categories = useList<CategoryRow>({ resource: 'category', pagination: { mode: 'off' } });
  const experience = useList<ExperienceRow>({ resource: 'experience', pagination: { mode: 'off' } });
  const education = useList<EducationRow>({ resource: 'education', pagination: { mode: 'off' } });
  const skills = useList<SkillRow>({ resource: 'skill', pagination: { mode: 'off' } });
  const siteText = useList<SiteTextRow>({ resource: 'site_text', pagination: { mode: 'off' } });
  const profile = useList<ProfileRow>({ resource: 'profile', pagination: { mode: 'off' } });
  const coversQuery = useList<ProjectMediaRow>({
    resource: 'project_media',
    pagination: { mode: 'off' },
    filters: [{ field: 'slot', operator: 'eq', value: 'cover' }],
  });

  const loading =
    projects.query.isLoading ||
    categories.query.isLoading ||
    experience.query.isLoading ||
    education.query.isLoading ||
    skills.query.isLoading ||
    siteText.query.isLoading ||
    profile.query.isLoading ||
    coversQuery.query.isLoading;

  const error =
    projects.query.isError ||
    categories.query.isError ||
    experience.query.isError ||
    education.query.isError ||
    skills.query.isError ||
    siteText.query.isError ||
    profile.query.isError ||
    coversQuery.query.isError;

  const projectRows = useMemo(() => projects.result.data ?? [], [projects.result.data]);
  const profileRows = useMemo(() => profile.result.data ?? [], [profile.result.data]);
  const covers = useMemo(
    () => coverByProject(coversQuery.result.data ?? []),
    [coversQuery.result.data],
  );

  const lastBuildIso =
    (publishState.kind === 'done' || publishState.kind === 'polling') && publishState.workflowStatus.run
      ? publishState.workflowStatus.run.created_at
      : publishState.kind === 'done'
      ? publishState.requestedAt
      : readLastBuildRequest();

  const counts = useMemo(
    () =>
      computeOverviewCounts({
        projects: projectRows,
        categories: categories.result.data ?? [],
        profile: profileRows,
        experience: experience.result.data ?? [],
        education: education.result.data ?? [],
        skills: skills.result.data ?? [],
        siteText: siteText.result.data ?? [],
      }),
    [
      projectRows,
      categories.result.data,
      profileRows,
      experience.result.data,
      education.result.data,
      skills.result.data,
      siteText.result.data,
    ],
  );

  const comingSoon = useMemo(
    () => buildComingSoonItems(projectRows, profileRows, covers),
    [projectRows, profileRows, covers],
  );

  const editedSince = useMemo(() => {
    const candidates = buildEditedSinceCandidates({
      projects: projectRows,
      profile: profileRows,
      experience: experience.result.data ?? [],
      siteText: siteText.result.data ?? [],
      coverById: covers,
    });
    return selectEditedSince(lastBuildIso, candidates);
  }, [
    projectRows,
    profileRows,
    experience.result.data,
    siteText.result.data,
    covers,
    lastBuildIso,
  ]);

  return (
    <>
      <OverviewContentView
        loading={loading}
        error={error}
        counts={counts}
        comingSoon={comingSoon}
        lastBuildIso={lastBuildIso}
        editedSince={editedSince}
        publishState={publishState}
        onPublish={() => void publish()}
        onReset={reset}
        getJobStatusText={getJobStatusText}
        getStepStatusText={getStepStatusText}
        formatTime={formatTime}
        getStepDuration={getStepDuration}
      />
      {!loading && !error ? <VisitorsView /> : null}
    </>
  );
}