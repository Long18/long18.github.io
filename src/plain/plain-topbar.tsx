import { translate } from '../i18n/messages';
import { alternatePath, type PlainPage } from './plain-page-list';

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
      >
        {current}
        <span className="topbar__muted"> / {other}</span>
      </a>
    </nav>
  );
}
