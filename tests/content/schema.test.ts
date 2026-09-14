import { describe, expect, it } from 'vitest';

import {
  categoryRowSchema,
  educationRowSchema,
  experienceRowSchema,
  i18nTextSchema,
  profileRowSchema,
  projectMetricsSchema,
  projectRowSchema,
  siteTextRowSchema,
  skillGroupSchema,
  skillRowSchema,
  stageContentRowSchema,
} from '../../src/content/schema';

const requiredI18n = { en: 'English copy' };
const optionalEmpty = { en: '' };

describe('content schema i18n', () => {
  it('requires non-empty English', () => {
    expect(i18nTextSchema.parse({ en: 'Hello' })).toEqual({ en: 'Hello' });
    expect(() => i18nTextSchema.parse({ vi: 'Xin chào' })).toThrow();
    expect(() => i18nTextSchema.parse({ en: '' })).toThrow();
  });

  it('allows optional Vietnamese', () => {
    const parsed = i18nTextSchema.parse({ en: 'Hello', vi: 'Xin chào' });
    expect(parsed.vi).toBe('Xin chào');
  });
});

describe('content schema rows', () => {
  it('parses a valid profile row', () => {
    profileRowSchema.parse({
      id: 'profile-1',
      display_name: 'Long',
      full_name: 'Lê Nguyễn Thành Long',
      role: requiredI18n,
      location: requiredI18n,
      statement: requiredI18n,
      email: 'us.thanhlong18@gmail.com',
      links: [{ label: 'GitHub', url: 'https://github.com/Long18' }],
      avatar_path: null,
      resume_path: null,
      resume_url: null,
    });
  });

  it('parses a valid experience row', () => {
    experienceRowSchema.parse({
      id: 'exp-1',
      company: 'Acme',
      role: requiredI18n,
      started_on: '2020-01-01',
      ended_on: null,
      summary: optionalEmpty,
      highlights: [requiredI18n],
      tech: ['TypeScript'],
      sort: 1,
    });
  });

  it('parses a valid education row', () => {
    educationRowSchema.parse({
      id: 'edu-1',
      school: 'Example University',
      degree: requiredI18n,
      started_on: '2016-09-01',
      ended_on: '2020-06-01',
      note: optionalEmpty,
    });
  });

  it('parses a valid skill row and enforces group and mark rules', () => {
    for (const group of skillGroupSchema.options) {
      skillRowSchema.parse({
        id: `skill-${group}`,
        name: 'TypeScript',
        group,
        icon: 'typescript',
        icon_path: null,
        mark: 'TS',
        featured: true,
        sort: 1,
      });
    }
    expect(() =>
      skillRowSchema.parse({
        id: 'skill-bad',
        name: 'X',
        group: 'framework',
        icon: null,
        icon_path: null,
        mark: 'ABCD',
        featured: false,
        sort: 0,
      }),
    ).toThrow();
  });

  it('parses a valid category row', () => {
    categoryRowSchema.parse({
      id: 'cat-1',
      slug: 'game',
      label: requiredI18n,
      sort: 1,
      published: true,
    });
  });

  it('parses a valid project row', () => {
    projectRowSchema.parse({
      id: 'proj-1',
      slug: 'sample',
      title: 'Sample',
      headline: requiredI18n,
      category_id: 'cat-1',
      engine: 'Unity',
      started_on: '2021-01-01',
      ended_on: null,
      team_size: 3,
      team_note: optionalEmpty,
      role: optionalEmpty,
      summary: optionalEmpty,
      outcome: optionalEmpty,
      highlights: [{ title: requiredI18n, text: optionalEmpty }],
      tech: ['C#'],
      links: {
        store: null,
        site: 'https://example.com',
        source: null,
        video: null,
      },
      metrics: {
        downloads: {
          mode: 'live',
          sources: [
            {
              store: 'google_play',
              source: 'com.example.app',
              value: '100K+',
              as_of: null,
              fetched_at: '2026-01-01T00:00:00Z',
            },
            {
              store: 'app_store',
              source: '123456789',
              value: 50_000,
              as_of: '2025-12-01',
              fetched_at: null,
            },
          ],
        },
      },
      featured: false,
      published: true,
      sort: 1,
    });
  });

  it('parses stage_content and site_text rows', () => {
    stageContentRowSchema.parse({
      stage_id: 'player',
      slot: 'featured',
      ref_table: 'project',
      ref_id: 'proj-1',
      sort: 0,
    });
    siteTextRowSchema.parse({ key: 'gate.hold', value: requiredI18n });
  });
});

describe('project metrics', () => {
  it('accepts two store sources and rejects an unknown store', () => {
    projectMetricsSchema.parse({
      downloads: {
        mode: 'as_of',
        sources: [
          {
            store: 'google_play',
            source: 'com.example.a',
            value: 1,
            as_of: '2026-01-01',
            fetched_at: null,
          },
          {
            store: 'app_store',
            source: 'id123',
            value: '2K+',
            as_of: null,
            fetched_at: '2026-01-02T00:00:00Z',
          },
        ],
      },
    });
    expect(() =>
      projectMetricsSchema.parse({
        downloads: {
          mode: 'live',
          sources: [
            {
              store: 'steam',
              source: 'app/123',
              value: 0,
              as_of: null,
              fetched_at: null,
            },
          ],
        },
      }),
    ).toThrow();
  });
});