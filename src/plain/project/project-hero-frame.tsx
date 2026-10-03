import type { ResolvedProjectMedia } from '../../content/snapshot/group-project-page';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { ProjectFigurePlaypause } from './blocks/project-figure-playpause';
import {
  mediaAssetSrc,
  mediaDimensions,
  mediaPosterSrc,
  viewerKindForMedia,
} from './project-media-view';
import { mediaKindLabel } from './project-media-kind-label';
import { viewerOpenLabel } from './project-viewer-label';

const HERO_RATIO = 16 / 9;

export type ProjectHeroFrameProps = {
  locale: Locale;
  hero: ResolvedProjectMedia | null;
};

export function ProjectHeroFrame({ locale, hero }: ProjectHeroFrameProps) {
  if (!hero) {
    return (
      <div
        className="project-page__frame project-page__frame--hero"
        data-hero=""
        style={{ aspectRatio: `${1600} / ${Math.round(1600 / HERO_RATIO)}` }}
      >
        <div className="project-page__frame-empty" aria-hidden="true" />
      </div>
    );
  }

  const { width, height } = mediaDimensions(hero);
  const ratio = hero.width && hero.height ? `${width} / ${height}` : `16 / 9`;
  const poster = mediaPosterSrc(hero);
  const src = mediaAssetSrc(hero);
  const label = hero.alt || t(locale, 'plain.project.hero.alt');
  const viewKind = viewerKindForMedia(hero);

  return (
    <div
      className="project-page__frame project-page__frame--hero"
      data-hero=""
      style={{ aspectRatio: ratio }}
      data-view=""
      data-kind={viewKind}
      data-src={src}
      data-poster={poster}
      data-caption={label}
    >
      <HeroMedia hero={hero} poster={poster} src={src} width={width} height={height} label={label} locale={locale} />
      <span className="project-page__media-badge">{mediaKindLabel(locale, viewKind)}</span>
      <button type="button" className="project-page__open" aria-label={viewerOpenLabel(locale, label)} />
    </div>
  );
}

type HeroMediaProps = {
  hero: ResolvedProjectMedia;
  poster: string;
  src: string;
  width: number;
  height: number;
  label: string;
  locale: Locale;
};

function HeroMedia({ hero, poster, src, width, height, label, locale }: HeroMediaProps) {
  if (hero.kind === 'animation') {
    return (
      <>
        <img src={poster} data-gif={src} alt={label} width={width} height={height} loading="eager" decoding="async" />
        <ProjectFigurePlaypause locale={locale} />
      </>
    );
  }
  if (hero.kind === 'video' && hero.playback !== 'controls') {
    return (
      <>
        <video
          muted
          loop
          playsInline
          preload="none"
          poster={poster}
          data-loop=""
          data-src={src}
          width={width}
          height={height}
          aria-label={label}
        />
        <ProjectFigurePlaypause locale={locale} />
      </>
    );
  }
  if (hero.kind === 'video' && hero.playback === 'controls') {
    return <img src={poster} alt="" width={width} height={height} loading="eager" decoding="async" />;
  }
  if (hero.kind === 'embed') {
    return (
      <>
        {poster ? (
          <img src={poster} alt="" width={width} height={height} loading="eager" decoding="async" />
        ) : (
          <div className="project-page__frame-empty" aria-hidden="true" />
        )}
        {hero.url ? (
          <button type="button" className="project-page__embed-play" data-embed={hero.url}>
            <span aria-hidden="true">▶</span>
            <span className="project-page__embed-play-label">
              {t(locale, 'plain.project.embed.play')}
            </span>
          </button>
        ) : null}
      </>
    );
  }
  return (
    <img
      className="project-page__hero-media"
      src={src || poster}
      alt={label}
      width={width}
      height={height}
      loading="eager"
      decoding="async"
    />
  );
}