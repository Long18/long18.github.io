import type { ResolvedProjectMedia } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import { t } from '../../../i18n';
import {
  mediaDimensions,
  mediaPosterSrc,
  viewerKindForMedia,
} from '../project-media-view';
import { ProjectFigureCaption } from './project-figure-caption';
import { viewerOpenLabel } from '../project-viewer-label';

export type ProjectFigureEmbedProps = {
  locale: Locale;
  media: ResolvedProjectMedia;
  number: number;
  frameClassName: string;
  arrive?: boolean;
};

export function ProjectFigureEmbed({
  locale,
  media,
  number,
  frameClassName,
  arrive,
}: ProjectFigureEmbedProps) {
  const { width, height } = mediaDimensions(media);
  const poster = mediaPosterSrc(media);
  const embedSrc = media.url ?? '';
  const label = media.alt || media.caption;
  const figureProps: Record<string, string> = {};
  if (arrive) figureProps['data-arrive'] = 'true';

  return (
    <figure className="project-page__figure project-page__figure--embed" {...figureProps}>
      <div
        className={frameClassName}
        data-view=""
        data-kind={viewerKindForMedia(media)}
        data-src={embedSrc}
        data-poster={poster}
        data-caption={label}
      >
        {poster ? (
          <img src={poster} alt="" width={width} height={height} loading="lazy" decoding="async" />
        ) : (
          <div className="project-page__frame-empty" aria-hidden="true" />
        )}
        {embedSrc ? (
          <button type="button" className="project-page__embed-play" data-embed={embedSrc}>
            <span aria-hidden="true">▶</span>
            <span className="project-page__embed-play-label">
              {t(locale, 'plain.project.embed.play')}
            </span>
          </button>
        ) : null}
        <button type="button" className="project-page__open" aria-label={viewerOpenLabel(locale, label)} />
      </div>
      <ProjectFigureCaption locale={locale} number={number} caption={media.caption} />
    </figure>
  );
}
