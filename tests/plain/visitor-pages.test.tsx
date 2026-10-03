import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { t } from '../../src/i18n';
import { renderPage } from '../../src/plain/plain-page-render';
import { routePath } from '../../src/plain/routes';
import { MePage } from '../../src/plain/visitor/me-page';
import { SignInPage } from '../../src/plain/visitor/sign-in-page';

describe('visitor plain pages', () => {
  const snapshotEn = buildSnapshot(snapshotFixture, 'en');
  const snapshotVi = buildSnapshot(snapshotFixture, 'vi');

  it.each(['en', 'vi'] as const)('sign-in page renders locale %s', (locale) => {
    const snapshot = locale === 'en' ? snapshotEn : snapshotVi;
    const html = renderToString(
      createElement(SignInPage, { locale, snapshot }),
    );
    expect(html).toContain(t(locale, 'visitor.signIn.h1'));
    expect(html).toContain(t(locale, 'visitor.signIn.emailLabel'));
  });

  it.each(['en', 'vi'] as const)('me page signed-out shell locale %s', (locale) => {
    const snapshot = locale === 'en' ? snapshotEn : snapshotVi;
    const html = renderToString(createElement(MePage, { locale, snapshot }));
    expect(html).toContain(t(locale, 'visitor.me.signedOut.h1'));
    expect(html).toContain(t(locale, 'visitor.me.delete'));
  });

  it('prerender renderPage includes sign-in and me routes', () => {
    for (const locale of ['en', 'vi'] as const) {
      const snapshot = buildSnapshot(snapshotFixture, locale);
      for (const routeId of ['sign-in', 'me'] as const) {
        const page = { routeId, locale, path: routePath(routeId, locale) };
        const { html, robots } = renderPage(page, snapshot);
        expect((html.match(/<h1\b/g) ?? []).length).toBeGreaterThanOrEqual(1);
        if (routeId === 'me') {
          expect(robots).toBe('noindex');
        }
      }
    }
  });
});