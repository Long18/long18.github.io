import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { t } from '../../src/i18n';
import { ProjectPage } from '../../src/plain/project-page';
import { projectYears } from '../../src/plain/project-years';
import { ProjectsIndexPage } from '../../src/plain/projects-index-page';
import {
  plainNavRouteIds,
  routePath,
  type PlainRouteId,
} from '../../src/plain/routes';

function countMatches(html: string, pattern: RegExp): number {
  return [...html.matchAll(pattern)].length;
}

function navPaths(locale: 'en' | 'vi'): string[] {
  return plainNavRouteIds.map((id) => routePath(id, locale));
}

function assertPlainShell(
  html: string,
  locale: 'en' | 'vi',
  pageId: PlainRouteId,
  projectSlug?: string,
) {
  expect(countMatches(html, /<h1\b/g)).toBe(1);
  expect(html).toContain('#main');
  expect(html).toContain(t(locale, 'plain.skipToMain'));
  for (const href of navPaths(locale)) {
    expect(html).toContain(`href="${href}"`);
  }
  const otherLocale = locale === 'en' ? 'vi' : 'en';
  expect(html).toContain(routePath(pageId, otherLocale, projectSlug));
  expect(html).toContain(`id="main"`);
}

describe('projectYears', () => {
  it('formats a single year and a range', () => {
    expect(
      projectYears({ started_on: '2024-01-01', ended_on: null }),
    ).toBe('2024');
    expect(
      projectYears({ started_on: '2022-06-01', ended_on: '2024-04-01' }),
    ).toBe('2022–2024');
  });
});

describe('plain projects pages', () => {
  const emptySnapshot = buildSnapshot(snapshotFixture, 'en');
  const locales = ['en', 'vi'] as const;

  it.each(locales)('projects index (%s): categories, links, shell', (locale) => {
    const snapshot = locale === 'en' ? emptySnapshot : buildSnapshot(snapshotFixture, 'vi');
    const html = renderToString(
      <ProjectsIndexPage locale={locale} snapshot={snapshot} />,
    );
    assertPlainShell(html, locale, 'projects');
    expect(html).toContain(t(locale, 'plain.projects.h1'));
    const project = snapshot.projects[0]!;
    expect(html).toContain(project.title);
    expect(html).toContain(routePath('project', locale, project.slug));
    const headings = [...html.matchAll(/<h[12]\b[^>]*>([^<]+)</g)].map((m) => m[1]);
    expect(headings[0]).toBe(t(locale, 'plain.projects.h1'));
    expect(headings[1]).toBe(snapshot.categories[0]!.label);
  });

  it.each(locales)('project page (%s): facts, links, shell', (locale) => {
    const snapshot = locale === 'en' ? emptySnapshot : buildSnapshot(snapshotFixture, 'vi');
    const slug = snapshot.projects[0]!.slug;
    const html = renderToString(
      <ProjectPage locale={locale} snapshot={snapshot} slug={slug} />,
    );
    assertPlainShell(html, locale, 'project', slug);
    expect(html).toContain(t(locale, 'plain.projects.back'));
    expect(html).toContain(routePath('projects', locale));
    expect(html).toContain(t(locale, 'plain.comingSoon'));
    expect(html).toContain('disabled');
    const sectionHeadings = [...html.matchAll(/<h2\b[^>]*>([^<]+)</g)].map((m) => m[1]);
    expect(sectionHeadings[0]).toBe(t(locale, 'plain.projects.links'));
  });

  it('fixture vi: Vietnamese project index labels', () => {
    const snapshot = buildSnapshot(snapshotFixture, 'vi');
    const html = renderToString(
      <ProjectsIndexPage locale="vi" snapshot={snapshot} />,
    );
    expect(html).toContain(t('vi', 'plain.projects.h1'));
    expect(t('vi', 'plain.projects.h1')).toBe('Dự án');
  });

  it('empty optional fields render Coming soon', () => {
    const html = renderToString(
      <ProjectPage locale="en" snapshot={emptySnapshot} slug="live-app" />,
    );
    expect(html).toContain(t('en', 'plain.comingSoon'));
    expect(html).toContain(t('en', 'plain.projects.link.store'));
    expect(html).toContain(t('en', 'plain.projects.link.site'));
  });
});