import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { t } from '../../src/i18n';
import { AboutPage } from '../../src/plain/about-page';
import { plainNavRouteIds, routePath } from '../../src/plain/routes';

function snapshotFor(locale: 'en' | 'vi') {
  return buildSnapshot(snapshotFixture, locale);
}

function countMatches(html: string, pattern: RegExp): number {
  return [...html.matchAll(pattern)].length;
}

function navPaths(locale: 'en' | 'vi'): string[] {
  return plainNavRouteIds.map((id) => routePath(id, locale));
}

function assertAboutShell(html: string, locale: 'en' | 'vi') {
  expect(countMatches(html, /<h1\b/g)).toBe(1);
  expect(html).toContain('#main');
  expect(html).toContain(t(locale, 'plain.skipToMain'));
  for (const href of navPaths(locale)) {
    expect(html).toContain(`href="${href}"`);
  }
  expect(html).toContain(routePath('about', locale === 'en' ? 'vi' : 'en'));
}

function headingOrder(html: string): string[] {
  const titles = [
    t('en', 'plain.about.experience'),
    t('en', 'plain.about.education'),
    t('en', 'plain.about.skills'),
  ];
  const positions = titles.map((title) => html.indexOf(title));
  expect(positions.every((p) => p >= 0)).toBe(true);
  for (let i = 1; i < positions.length; i += 1) {
    expect(positions[i]!).toBeGreaterThan(positions[i - 1]!);
  }
  return titles;
}

describe('AboutPage', () => {
  it('en: shell, heading order, profile and skills from snapshot', () => {
    const locale = 'en';
    const snapshot = snapshotFor(locale);
    const html = renderToString(
      <AboutPage locale={locale} snapshot={snapshot} />,
    );
    assertAboutShell(html, locale);
    headingOrder(html);
    expect(html).toContain(t(locale, 'plain.about.h1'));
    expect(html).toContain(snapshot.profile.full_name);
    expect(html).toContain(snapshot.profile.role);
    expect(html).toContain('TypeScript');
    expect(html).toContain(t(locale, 'plain.about.present'));
  });

  it('vi: Vietnamese section labels', () => {
    const locale = 'vi';
    const snapshot = snapshotFor(locale);
    const html = renderToString(
      <AboutPage locale={locale} snapshot={snapshot} />,
    );
    assertAboutShell(html, locale);
    expect(html).toContain(t(locale, 'plain.about.h1'));
    expect(html).toContain(t(locale, 'plain.about.experience'));
    expect(html).toContain(t(locale, 'plain.about.education'));
    expect(html).toContain(t(locale, 'plain.about.skills'));
    expect(html).toContain(t(locale, 'plain.about.present'));
  });

  it('empty fields: coming soon for summary and résumé', () => {
    const snapshot = buildSnapshot(
      {
        ...snapshotFixture,
        experience: [
          {
            id: 'exp-1',
            company: 'Acme Corp',
            role: { en: 'Engineer' },
            started_on: '2022-06-01',
            ended_on: null,
            summary: { en: '' },
            highlights: [],
            tech: ['Go'],
            sort: 1,
          },
        ],
        profile: [
          {
            ...snapshotFixture.profile[0]!,
            resume_path: null,
            resume_url: null,
          },
        ],
      },
      'en',
    );
    const html = renderToString(
      <AboutPage locale="en" snapshot={snapshot} />,
    );
    expect(html).toContain('Acme Corp');
    expect(html).toContain(t('en', 'plain.comingSoon'));
    expect(html).toContain('disabled');
    expect(html).toContain(t('en', 'plain.about.resume'));
  });
});