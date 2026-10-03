import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { t } from '../../src/i18n';
import { listPages } from '../../src/plain/plain-page-list';
import { renderPage } from '../../src/plain/plain-page-render';
import { routePath } from '../../src/plain/routes';

describe('render-page', () => {
  const snapshotEn = buildSnapshot(snapshotFixture, 'en');
  const publishedSlugs = snapshotEn.projects
    .filter((p) => p.published)
    .map((p) => p.slug);

  it('listPages covers every route, locale, and published slug', () => {
    const pages = listPages(snapshotEn);
    const locales = ['en', 'vi'] as const;
    const staticRoutes = [
      'home',
      'about',
      'projects',
      'contact',
      'versions',
      'sign-in',
      'me',
    ] as const;

    for (const locale of locales) {
      for (const routeId of staticRoutes) {
        expect(pages).toContainEqual({
          routeId,
          locale,
          path: routePath(routeId, locale),
        });
      }
      for (const slug of publishedSlugs) {
        expect(pages).toContainEqual({
          routeId: 'project',
          locale,
          path: routePath('project', locale, slug),
          slug,
        });
      }
    }

    expect(pages).toHaveLength(
      locales.length * (staticRoutes.length + publishedSlugs.length),
    );
  });

  it.each(['en', 'vi'] as const)(
    'renderPage (%s home): h1 and localized title',
    (locale) => {
      const snapshot = buildSnapshot(snapshotFixture, locale);
      const page = {
        routeId: 'home' as const,
        locale,
        path: routePath('home', locale),
      };
      const { html, title, jsonLd, openGraph } = renderPage(page, snapshot);

      expect((html.match(/<h1\b/g) ?? []).length).toBe(1);
      expect(html).toContain(snapshot.profile.display_name);
      expect(title).toContain(snapshot.profile.display_name);
      expect(title).toContain(snapshot.profile.role);
      expect(jsonLd.some((b) => b['@type'] === 'Person')).toBe(true);
      expect(jsonLd.some((b) => b['@type'] === 'FAQPage')).toBe(true);
      expect(openGraph.title).toBe(title);
      expect(openGraph.url).toContain(page.path);
      expect(openGraph.locale).toBe(locale === 'vi' ? 'vi_VN' : 'en_US');
      expect(openGraph.image).toContain('/icons/icon-512.png');
      expect(openGraph.imageAlt).toBe(snapshot.profile.display_name);
    },
  );

  it.each(['en', 'vi'] as const)(
    'renderPage (%s about): localized h1 in title',
    (locale) => {
      const snapshot = buildSnapshot(snapshotFixture, locale);
      const page = {
        routeId: 'about' as const,
        locale,
        path: routePath('about', locale),
      };
      const { html, title } = renderPage(page, snapshot);

      expect(html).toContain(t(locale, 'plain.about.h1'));
      expect(title).toContain(t(locale, 'plain.about.h1'));
    },
  );
});