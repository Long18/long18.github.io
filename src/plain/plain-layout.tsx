import type { ReactNode } from 'react';

import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { ConsentHost } from '../panels/consent/consent-host';
import { requestConsentOpen } from '../panels/consent/consent-open';
import { PlainVisitorHeaderPill } from '../hud/visitor/hud-level-pill';
import {
  navLabelKey,
  plainNavRouteIds,
  routePath,
  type PlainRouteId,
} from './routes';

const linkClass =
  'rounded-sm underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

export type PlainLayoutProps = {
  locale: Locale;
  pageId: PlainRouteId;
  snapshot: ContentSnapshot;
  projectSlug?: string;
  children: ReactNode;
};

export function PlainLayout({
  locale,
  pageId,
  snapshot,
  projectSlug,
  children,
}: PlainLayoutProps) {
  const otherLocale: Locale = locale === 'en' ? 'vi' : 'en';
  const otherLangHref = routePath(pageId, otherLocale, projectSlug);
  const otherLangKey =
    otherLocale === 'vi' ? 'plain.lang.switchToVi' : 'plain.lang.switchToEn';
  const { profile } = snapshot;

  return (
    <div className="min-h-screen bg-[var(--color-ink)] text-[var(--hud-fg)]">
      <a href="#main" className={`${linkClass} sr-only focus:not-sr-only`}>
        {t(locale, 'plain.skipToMain')}
      </a>
      <header className="mx-auto max-w-3xl px-4 py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <p className="font-[family-name:var(--font-display)] text-xl text-[var(--color-accent)]">
            <a href={routePath('home', locale)} className={linkClass}>
              {profile.display_name}
            </a>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <PlainVisitorHeaderPill locale={locale} />
            <a href={otherLangHref} className={linkClass} hrefLang={otherLocale}>
              {t(locale, otherLangKey)}
            </a>
          </div>
        </div>
        <nav aria-label={t(locale, 'plain.nav.aria')} className="mt-4">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {plainNavRouteIds.map((id) => (
              <li key={id}>
                <a
                  href={routePath(id, locale)}
                  aria-current={id === pageId ? 'page' : undefined}
                  className={linkClass}
                >
                  {t(locale, navLabelKey(id))}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 pb-12">
        {children}
      </main>
      <footer className="mx-auto max-w-3xl border-t border-[var(--hud-border)] px-4 py-8 text-sm text-[var(--hud-fg-muted)]">
        <p className="mb-2">
          <a
            href={routePath('contact', locale)}
            className={linkClass}
          >
            {t(locale, 'plain.nav.contact')}
          </a>
          {' · '}
          <a href={`mailto:${profile.email}`} className={linkClass}>
            {profile.email}
          </a>
        </p>
        <ul className="mb-4 flex flex-wrap gap-x-4 gap-y-1">
          {profile.links
            .filter((link): link is { label: string; url: string } =>
              Boolean(link.url),
            )
            .map((link) => (
              <li key={link.url}>
                <a href={link.url} className={linkClass}>
                  {link.label}
                </a>
              </li>
            ))}
        </ul>
        <p>
          <a href={routePath('versions', locale)} className={linkClass}>
            {t(locale, 'plain.footer.earlierVersions')}
          </a>
          {' · '}
          <button
            type="button"
            className={`${linkClass} border-0 bg-transparent p-0 font-inherit text-inherit`}
            onClick={() => requestConsentOpen()}
          >
            {t(locale, 'consent.cookies')}
          </button>
        </p>
      </footer>
      <div className="plain-consent-host">
        <ConsentHost locale={locale} tone="dark" />
      </div>
    </div>
  );
}