import { trackEvent } from '../analytics/track';
import { translate } from '../i18n/messages';
import { alternatePath, type PlainPage } from './plain-page-list';
import { writeStoredLocale } from '../i18n';

type PlainTopbarProps = {
  page: PlainPage;
  backHref: string;
  backLabel: string;
  title: string;
};

/** Port's plain top bar: back, the page name, and the other language. */
export function PlainTopbar({ page, backHref, backLabel, title }: PlainTopbarProps) {
  const current = page.locale === 'vi' ? 'VI' : 'EN';
  const other = page.locale === 'vi' ? 'EN' : 'VI';
  const nextLocale = page.locale === 'vi' ? 'en' : 'vi';
  const handleLanguageSwitch = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    trackEvent({ event_name: 'language_switched', event_category: 'preference', properties: { from: page.locale, to: nextLocale } });
    writeStoredLocale(nextLocale);
    window.location.href = alternatePath(page);
  };
  return (
    <nav className="topbar" aria-label="Page">
      <a className="pill ink-pill label back" href={backHref}>
        {backLabel}
      </a>
      <span className="label topbar__title">{title}</span>
      <a
        className="pill ink-pill label"
        href={alternatePath(page)}
        aria-label={translate(page.locale, page.locale === 'vi' ? 'hud.language.ariaVi' : 'hud.language.ariaEn')}
        onClick={handleLanguageSwitch}
      >
        {current}
        <span className="topbar__muted"> / {other}</span>
      </a>
    </nav>
  );
}
