import type { ResolvedProjectMedia } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import {
  mediaAssetSrc,
  mediaDimensions,
  mediaPosterSrc,
  viewerKindForMedia,
} from '../project-media-view';
import { ProjectFigurePlaypause } from './project-figure-playpause';
import { ProjectFigureShell } from './project-figure-shell';

export type ProjectFigureAnimationProps = {
  locale: Locale;
  media: ResolvedProjectMedia;
  number: number;
  frameClassName: string;
  driftOnFigure?: boolean;
  speed?: string | null;
  arrive?: boolean;
};

export function ProjectFigureAnimation({
  locale,
  media,
  number,
  frameClassName,
  driftOnFigure,
  speed,
  arrive,
}: ProjectFigureAnimationProps) {
  const { width, height } = mediaDimensions(media);
  const poster = mediaPosterSrc(media);
  const gifSrc = mediaAssetSrc(media);

  return (
    <ProjectFigureShell
      locale={locale}
      number={number}
      caption={media.caption}
      frameClassName={frameClassName}
      viewKind={viewerKindForMedia(media)}
      viewSrc={gifSrc}
      viewPoster={poster}
      viewCaption={media.alt || media.caption}
      driftOnFrame={driftOnFigure}
      speed={speed}
      arrive={arrive}
    >
      <img
        src={poster}
        data-gif={gifSrc}
        alt={media.alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
      />
      <ProjectFigurePlaypause locale={locale} />
    </ProjectFigureShell>
  );
}