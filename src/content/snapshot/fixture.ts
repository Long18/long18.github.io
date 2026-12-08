import { defaultExploreMapRow } from '../explore-map-defaults';
import { explorePinUvFromIndex } from '../explore-map-pin-layout';

import type { RawContentRows } from './build-snapshot';
import { fixtureProgressionRows } from './fixture-progression';
import { fixtureProjectPageRows } from './fixture-project-page';
import { stageSiteText } from './fixture-stage-text';
import { versionSiteText } from './fixture-version-text';

const requiredI18n = { en: 'English copy', vi: 'Bản tiếng Việt' };
const enOnlyI18n = { en: 'English only' };
const optionalEmpty = { en: '' };

const emptyMetrics = {
  downloads: { mode: 'live' as const, sources: [] as [] },
};

const stageContentFixture = [
  { stage_id: 'shipped', slot: 'featured', ref_table: 'project', ref_id: 'p1000001-0000-4000-8000-000000000001', sort: 1 },
  { stage_id: 'shipped', slot: 'featured', ref_table: 'project', ref_id: 'p1000002-0000-4000-8000-000000000002', sort: 2 },
  { stage_id: 'shipped', slot: 'featured', ref_table: 'project', ref_id: 'p1000017-0000-4000-8000-000000000017', sort: 3 },
  { stage_id: 'stack', slot: 'coins', ref_table: 'skill', ref_id: 'sk000006-0000-4000-8000-000000000001', sort: 1 },
  { stage_id: 'stack', slot: 'coins', ref_table: 'skill', ref_id: 'sk000007-0000-4000-8000-000000000001', sort: 2 },
  { stage_id: 'timeline', slot: 'entries', ref_table: 'experience', ref_id: 'e1000001-0000-4000-8000-000000000001', sort: 1 },
  { stage_id: 'timeline', slot: 'entries', ref_table: 'experience', ref_id: 'e1000002-0000-4000-8000-000000000002', sort: 2 },
] as const;

export const snapshotFixture: RawContentRows = {
  profile: [
    {
      id: 'profile-1',
      display_name: 'Long',
      full_name: 'Lê Nguyễn Thành Long',
      role: enOnlyI18n,
      location: requiredI18n,
      statement: requiredI18n,
      email: 'us.thanhlong18@gmail.com',
      phone: '+84 918 399 443',
      birthday: '2000-06-18',
      links: [{ label: 'GitHub', url: 'https://github.com/Long18' }],
      avatar_path: null,
      resume_path: null,
      resume_url: null,
    },
  ],
  experience: [
    {
      id: 'exp-fixture',
      company: 'Fixture Co',
      role: enOnlyI18n,
      started_on: '2020-01-01',
      ended_on: null,
      summary: optionalEmpty,
      highlights: [],
      tech: [],
      sort: 1,
    },
  ],
  education: [],
  skill: [
    {
      id: 'skill-ts',
      name: 'TypeScript',
      group: 'language',
      icon: 'typescript',
      icon_path: null,
      mark: 'TS',
      featured: true,
      sort: 2,
    },
    {
      id: 'skill-react',
      name: 'React',
      group: 'engine',
      icon: 'react',
      icon_path: null,
      mark: null,
      featured: false,
      sort: 1,
    },
  ],
  category: [
    {
      id: 'cat-web',
      slug: 'web',
      label: requiredI18n,
      sort: 2,
      published: true,
    },
    {
      id: 'cat-draft',
      slug: 'draft',
      label: { en: 'Draft', vi: 'Nháp' },
      sort: 1,
      published: false,
    },
  ],
  project: [
    {
      id: 'proj-live',
      slug: 'live-app',
      title: 'Live App',
      headline: requiredI18n,
      category_id: 'cat-web',
      engine: 'React',
      started_on: '2024-01-01',
      ended_on: null,
      team_size: 1,
      team_note: optionalEmpty,
      role: optionalEmpty,
      summary: optionalEmpty,
      outcome: optionalEmpty,
      highlights: [],
      tech: ['TypeScript'],
      links: { store: null, appStore: null, site: null, source: null, video: null, play: null },
      metrics: emptyMetrics,
      featured: true,
      published: true,
      sort: 2,
    },
    {
      id: 'proj-hidden',
      slug: 'hidden',
      title: 'Hidden',
      headline: { en: 'Hidden headline' },
      category_id: 'cat-web',
      engine: 'Unity',
      started_on: '2023-01-01',
      ended_on: null,
      team_size: null,
      team_note: optionalEmpty,
      role: optionalEmpty,
      summary: optionalEmpty,
      outcome: optionalEmpty,
      highlights: [],
      tech: [],
      links: { store: null, appStore: null, site: null, source: null, video: null, play: null },
      metrics: emptyMetrics,
      featured: false,
      published: false,
      sort: 1,
    },
  ],
  ...fixtureProjectPageRows,
  stage_content: [...stageContentFixture],
  site_text: [{ key: 'gate.hold', value: enOnlyI18n }, ...stageSiteText, ...versionSiteText],
  explore_map: [{ ...defaultExploreMapRow, updated_at: '2026-01-01T00:00:00.000Z' }],
  explore_map_pins: [
    {
      project_id: 'proj-live',
      ...explorePinUvFromIndex(0),
      zone_id: null,
    },
    {
      project_id: 'proj-hidden',
      ...explorePinUvFromIndex(1),
      zone_id: null,
    },
  ],
  ...fixtureProgressionRows,
};