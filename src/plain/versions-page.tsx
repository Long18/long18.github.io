import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { PlainLayout } from './plain-layout';

export type VersionsPageProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
};

const archiveLinks = [
  { href: '/archive/v3/', key: 'plain.versions.v3' as const },
  { href: '/archive/v2/', key: 'plain.versions.v2' as const },
  { href: '/archive/v1/', key: 'plain.versions.v1' as const },
] as const;

const linkClass =
  'underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

export function VersionsPage({ locale, snapshot }: VersionsPageProps) {
  return (
    <PlainLayout locale={locale} pageId="versions" snapshot={snapshot}>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-accent)]">
        {t(locale, 'plain.versions.h1')}
      </h1>
      <p className="mt-4 max-w-prose text-[var(--hud-fg-muted)]">
        {t(locale, 'plain.versions.intro')}
      </p>
      <ul className="mt-6 space-y-2">
        {archiveLinks.map(({ href, key }) => (
          <li key={href}>
            <a href={href} className={linkClass}>
              {t(locale, key)}
            </a>
          </li>
        ))}
      </ul>
    </PlainLayout>
  );
}