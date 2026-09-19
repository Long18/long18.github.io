import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { PlainLayout } from './plain-layout';

export type ContactPageProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
};

const linkClass =
  'underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

export function ContactPage({ locale, snapshot }: ContactPageProps) {
  const { profile } = snapshot;

  return (
    <PlainLayout locale={locale} pageId="contact" snapshot={snapshot}>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-accent)]">
        {t(locale, 'plain.contact.h1')}
      </h1>
      <p className="mt-6">
        <span className="text-[var(--hud-fg-muted)]">
          {t(locale, 'plain.contact.email')}
          {': '}
        </span>
        <a href={`mailto:${profile.email}`} className={linkClass}>
          {profile.email}
        </a>
      </p>
      <ul className="mt-6 space-y-2">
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
    </PlainLayout>
  );
}