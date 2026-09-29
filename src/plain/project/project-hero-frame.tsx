import type { ResolvedProjectMedia } from '../../content/snapshot/group-project-page';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';

const HERO_RATIO = 16 / 9;

export type ProjectHeroFrameProps = {
  locale: Locale;
  hero: ResolvedProjectMedia | null;
};

export function ProjectHeroFrame({ locale, hero }: ProjectHeroFrameProps) {
  const width = hero?.width ?? 1600;
  const height = hero?.height ?? Math.round(width / HERO_RATIO);
  const ratio = `${width} / ${height}`;

  return (
    <div
      className="project-page__hero-frame"
      style={{ aspectRatio: ratio, maxWidth: '100%' }}
      data-hero
    >
      {hero?.poster_path ?? hero?.asset_path ? (
        <img
          className="project-page__hero-media"
          src={hero.poster_path ?? hero.asset_path ?? ''}
          alt={hero.alt || t(locale, 'plain.project.hero.alt')}
          width={width}
          height={height}
          loading="eager"
          decoding="async"
        />
      ) : (
        <div className="project-page__hero-empty" aria-hidden="true" />
      )}
    </div>
  );
}