import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { profileLinkRows } from './contact-dialog-helpers';

const linkClass =
  'underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

export type ContactDialogLinksProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
};

export function ContactDialogLinks({ locale, snapshot }: ContactDialogLinksProps) {
  const { profile } = snapshot;
  const links = profileLinkRows(snapshot);

  return (
    <>
      <p className="mt-2 text-sm">
        <span className="text-[var(--hud-fg-muted)]">
          {t(locale, 'plain.contact.email')}
          {': '}
        </span>
        <a href={`mailto:${profile.email}`} className={linkClass}>
          {profile.email}
        </a>
      </p>
      <ul className="mt-2 space-y-1 text-sm">
        {links.map((link) => (
          <li key={link.url}>
            <a href={link.url} className={linkClass}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}