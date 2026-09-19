import type { ResolvedProject } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t, type I18nKey } from '../i18n';

const btnClass =
  'inline-block rounded-md border border-[var(--hud-border)] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-70';

const linkClass =
  'inline-block rounded-md border border-[var(--hud-border)] px-3 py-2 text-sm underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

type OtherLinkKey = 'site' | 'source' | 'video';

const otherLinkKeys: Record<OtherLinkKey, I18nKey> = {
  site: 'plain.projects.link.site',
  source: 'plain.projects.link.source',
  video: 'plain.projects.link.video',
};

function storeName(store: 'google_play' | 'app_store'): string {
  return store === 'google_play' ? 'Google Play' : 'App Store';
}

export type ProjectLinksProps = {
  locale: Locale;
  project: ResolvedProject;
};

export function ProjectLinks({ locale, project }: ProjectLinksProps) {
  const soon = t(locale, 'plain.comingSoon');
  const storeLabel = t(locale, 'plain.projects.link.store');
  const { links, metrics } = project;

  const storeItems =
    links.store?.trim() ? (
      <li>
        <a href={links.store} className={linkClass} rel="noopener noreferrer">
          {metrics.downloads.sources[0]
            ? storeName(metrics.downloads.sources[0].store)
            : storeLabel}
        </a>
      </li>
    ) : metrics.downloads.sources.length > 0 ? (
      metrics.downloads.sources.map((source) => (
        <li key={source.store}>
          <button type="button" className={btnClass} disabled>
            {storeName(source.store)}
            {' · '}
            {soon}
          </button>
        </li>
      ))
    ) : (
      <li key="store">
        <button type="button" className={btnClass} disabled>
          {storeLabel}
          {' · '}
          {soon}
        </button>
      </li>
    );

  return (
    <ul className="mt-2 flex flex-wrap gap-2">
      {storeItems}
      {(Object.keys(otherLinkKeys) as OtherLinkKey[]).map((key) => {
        const url = links[key];
        const label = t(locale, otherLinkKeys[key]);
        return (
          <li key={key}>
            {url?.trim() ? (
              <a href={url} className={linkClass} rel="noopener noreferrer">
                {label}
              </a>
            ) : (
              <button type="button" className={btnClass} disabled>
                {label}
                {' · '}
                {soon}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}