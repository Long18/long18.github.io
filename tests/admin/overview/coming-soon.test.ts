import { describe, expect, it } from 'vitest';

import {
  buildComingSoonItems,
  emptyFields,
} from '../../../src/admin/overview/coming-soon';
import type { ProfileRow, ProjectRow } from '../../../src/content/schema';

const sampleProject = (overrides: Partial<ProjectRow> = {}): ProjectRow => ({
  id: 'p1',
  slug: 'sample',
  title: 'Sample',
  headline: { en: 'Headline' },
  category_id: 'c1',
  engine: 'Unity',
  started_on: '2021-06-01',
  ended_on: null,
  team_size: null,
  team_note: { en: '' },
  role: { en: 'Role' },
  summary: { en: 'Summary' },
  outcome: { en: 'Outcome' },
  highlights: [],
  tech: [],
  links: { store: 'https://play.google.com', site: null, source: null, video: null },
  metrics: { downloads: { mode: 'live', sources: [] } },
  featured: false,
  published: true,
  sort: 1,
  ...overrides,
});

const sampleProfile = (overrides: Partial<ProfileRow> = {}): ProfileRow => ({
  id: 'prof',
  display_name: 'William',
  full_name: 'William',
  role: { en: 'Dev' },
  location: { en: 'VN' },
  statement: { en: 'Hi' },
  email: 'owner@example.com',
  links: [],
  avatar_path: null,
  resume_path: '/resume.pdf',
  resume_url: null,
  ...overrides,
});

describe('emptyFields project', () => {
  it('flags empty English copy fields', () => {
    expect(
      emptyFields(
        'project',
        sampleProject({
          headline: { en: '' },
          summary: { en: '  ' },
          outcome: { en: '' },
          role: { en: '' },
        }),
      ),
    ).toEqual(['headline', 'summary', 'outcome', 'role']);
  });

  it('flags empty links when every link is blank', () => {
    expect(
      emptyFields(
        'project',
        sampleProject({
          links: { store: null, site: '', source: null, video: null },
        }),
      ),
    ).toContain('links');
  });

  it('returns no fields when copy and links are filled', () => {
    expect(emptyFields('project', sampleProject())).toEqual([]);
  });
});

describe('emptyFields profile', () => {
  it('flags résumé when path and url are both empty', () => {
    expect(
      emptyFields('profile', sampleProfile({ resume_path: null, resume_url: null })),
    ).toEqual(['résumé']);
    expect(
      emptyFields('profile', sampleProfile({ resume_path: '  ', resume_url: null })),
    ).toEqual(['résumé']);
  });

  it('returns no fields when a résumé path is set', () => {
    expect(emptyFields('profile', sampleProfile({ resume_path: '/cv.pdf' }))).toEqual([]);
  });

  it('returns no fields when a résumé url is set', () => {
    expect(
      emptyFields('profile', sampleProfile({ resume_path: null, resume_url: 'https://cv.test' })),
    ).toEqual([]);
  });
});

describe('buildComingSoonItems', () => {
  it('skips unpublished projects and lists published gaps', () => {
    const items = buildComingSoonItems(
      [
        sampleProject({ id: 'live', published: true, role: { en: '' } }),
        sampleProject({ id: 'draft', published: false, role: { en: '' } }),
      ],
      [],
    );
    expect(items).toHaveLength(1);
    expect(items[0]?.id).toBe('live');
    expect(items[0]?.editHref).toBe('/admin/projects?tab=projects');
    expect(items[0]?.fields).toContain('role');
  });

  it('includes profile with edit link', () => {
    const items = buildComingSoonItems(
      [],
      [sampleProfile({ resume_path: null, resume_url: null })],
    );
    expect(items[0]?.editHref).toBe('/admin/about?tab=profile');
    expect(items[0]?.fields).toEqual(['résumé']);
  });
});