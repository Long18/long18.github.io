import { translate, type Locale } from '../../i18n/messages';
import { SITE_ORIGIN } from '../seo/site-origin';

type VersionPreviewProps = {
  id: string;
  href: string;
  locale: Locale;
  openLabel: string;
  /** This site's own line, drawn in the v4 window instead of loading the experience inside itself. */
  hereLine: string;
};

/**
 * A browser window showing a version live: the archived site runs in a scaled, inert frame; v4 shows a small picture
 * of this dark scene instead. The whole window is one link to the version.
 */
export function VersionPreview({ id, href, locale, openLabel, hereLine }: VersionPreviewProps) {
  const here = id === 'v4';
  return (
    <div className="browser">
      <span className="browser__bar" aria-hidden="true">
        <span className="browser__dots">
          <span />
          <span />
          <span />
        </span>
        <span className="browser__url">{`${new URL(SITE_ORIGIN).host}${href}`}</span>
      </span>
      <span className="browser__screen">
        {here ? (
          <span className="browser__here" aria-hidden="true">
            <span className="browser__here-label">{translate(locale, 'plain.versions.youAreHere')}</span>
            <span className="browser__here-line">{hereLine}</span>
            <span className="browser__here-dock">
              <span />
              <span />
              <span />
            </span>
          </span>
        ) : (
          // index.html by name: a dev server answers the bare folder with the experience, Pages with the archive either way.
          <iframe src={`${href}index.html`} title={`${id} preview`} loading="lazy" tabIndex={-1} aria-hidden="true" />
        )}
      </span>
      <a className="browser__link" href={href} aria-label={`${openLabel} ${id}`} />
    </div>
  );
}
