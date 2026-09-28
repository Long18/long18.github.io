import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { t } from '../../src/i18n';
import { ContactPage } from '../../src/plain/contact-page';
import { HomePage } from '../../src/plain/home-page';
import {
  plainNavRouteIds,
  routePath,
  type PlainRouteId,
} from '../../src/plain/routes';
import { VersionsPage } from '../../src/plain/versions-page';

function snapshotFor(locale: 'en' | 'vi') {
  return buildSnapshot(snapshotFixture, locale);
}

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
) {
  expect(countMatches(html, /<h1\b/g)).toBe(1);
  expect(html).toContain('#main');
  expect(html).toContain(t(locale, 'plain.skipToMain'));
  for (const href of navPaths(locale)) {
    expect(html).toContain(`href="${href}"`);
  }
  const otherLocale = locale === 'en' ? 'vi' : 'en';
  expect(html).toContain(routePath(pageId, otherLocale));
  expect(html).toContain(`id="main"`);
}

describe('plain pages', () => {
  const locales = ['en', 'vi'] as const;

  it.each(locales)('home (%s): FAQ, featured links, shell', (locale) => {
    const snapshot = snapshotFor(locale);
    const html = renderToString(
      <HomePage locale={locale} snapshot={snapshot} />,
    );
    assertPlainShell(html, locale, 'home');
    expect(html).toContain('<details');
    expect(html).toContain(t(locale, 'plain.faq.experienceWontStart.q'));
    expect(html).toContain(snapshot.profile.statement);
    expect(html).toContain(snapshot.profile.role);
  });

  it.each(locales)('contact (%s): email and shell', (locale) => {
    const snapshot = snapshotFor(locale);
    const html = renderToString(
      <ContactPage locale={locale} snapshot={snapshot} />,
    );
    assertPlainShell(html, locale, 'contact');
    expect(html).toContain(`mailto:${snapshot.profile.email}`);
  });

  it.each(locales)('versions (%s): archive links and shell', (locale) => {
    const snapshot = snapshotFor(locale);
    const html = renderToString(
      <VersionsPage locale={locale} snapshot={snapshot} />,
    );
    assertPlainShell(html, locale, 'versions');
    expect(html).toContain('href="/archive/v3/"');
    expect(html).toContain('href="/archive/v2/"');
    expect(html).toContain('href="/archive/v1/"');
  });
});