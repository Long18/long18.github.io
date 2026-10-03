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

export type ProjectFigureVideoLoopProps = {
  locale: Locale;
  media: ResolvedProjectMedia;
  number: number;
  frameClassName: string;
  driftOnFigure?: boolean;
  speed?: string | null;
  arrive?: boolean;
};

export function ProjectFigureVideoLoop({
  locale,
  media,
  number,
  frameClassName,
  driftOnFigure,
  speed,
  arrive,
}: ProjectFigureVideoLoopProps) {
  const { width, height } = mediaDimensions(media);
  const poster = mediaPosterSrc(media);
  const videoSrc = mediaAssetSrc(media);

  return (
    <ProjectFigureShell
      locale={locale}
      number={number}
      caption={media.caption}
      frameClassName={frameClassName}
      viewKind={viewerKindForMedia(media)}
      viewSrc={videoSrc}
      viewPoster={poster}
      viewCaption={media.alt || media.caption}
      driftOnFrame={driftOnFigure}
      speed={speed}
      arrive={arrive}
    >
      <video
        muted
        loop
        playsInline
        preload="none"
        poster={poster}
        data-loop=""
        data-src={videoSrc}
        width={width}
        height={height}
        aria-label={media.alt}
      />
      <ProjectFigurePlaypause locale={locale} />
    </ProjectFigureShell>
  );
}