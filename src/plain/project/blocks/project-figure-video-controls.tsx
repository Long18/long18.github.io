import type { ResolvedProjectMedia } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import { t } from '../../../i18n';
import {
  mediaAssetSrc,
  mediaDimensions,
  mediaPosterSrc,
  viewerKindForMedia,
} from '../project-media-view';
import { ProjectFigureCaption } from './project-figure-caption';
export type ProjectFigureVideoControlsProps = {
  locale: Locale;
  media: ResolvedProjectMedia;
  number: number;
  frameClassName: string;
  arrive?: boolean;
  extraCaption?: string;
};

export function ProjectFigureVideoControls({
  locale,
  media,
  number,
  frameClassName,
  arrive,
  extraCaption,
}: ProjectFigureVideoControlsProps) {
  const { width, height } = mediaDimensions(media);
  const poster = mediaPosterSrc(media);
  const videoSrc = mediaAssetSrc(media);
  const caption = extraCaption ?? media.caption;
  const figureProps: Record<string, string> = {};
  if (arrive) figureProps['data-arrive'] = 'true';

  return (
    <figure className="project-page__figure project-page__figure--embed" {...figureProps}>
      <div
        className={frameClassName}
        data-view=""
        data-kind={viewerKindForMedia(media)}
        data-src={videoSrc}
        data-poster={poster}
        data-caption={media.alt || caption}
      >
        <img src={poster} alt="" width={width} height={height} loading="lazy" decoding="async" />
        <button
          type="button"
          className="project-page__embed-play"
          data-embed={videoSrc}
        >
          <span aria-hidden="true">▶</span>
          <span className="project-page__embed-play-label">
            {t(locale, 'plain.project.embed.play')}
          </span>
        </button>
        <button
          type="button"
          className="project-page__open"
          aria-label={media.alt || caption}
        />
      </div>
      <ProjectFigureCaption locale={locale} number={number} caption={caption} />
    </figure>
  );
}