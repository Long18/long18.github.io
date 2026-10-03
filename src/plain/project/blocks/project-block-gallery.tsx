import type { ResolvedProjectBlock } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import type { FigureCounter } from '../project-figure-counter';
import { galleryItemSpeed } from '../project-gallery-speed';
import { ProjectGalleryCarousel } from './project-gallery-carousel';
import { ProjectFigure } from './project-figure';

export type ProjectBlockGalleryProps = {
  locale: Locale;
  block: ResolvedProjectBlock;
  counter: FigureCounter;
};

export function ProjectBlockGallery({ locale, block, counter }: ProjectBlockGalleryProps) {
  if (block.media.length === 0) {
    return null;
  }
  const arrangement = block.arrangement ?? 'row';

  if (arrangement === 'carousel') {
    return (
      <div className="project-page__block project-page__block--gallery">
        {block.heading.trim() ? (
          <p className="project-page__gallery-heading">{block.heading}</p>
        ) : null}
        <ProjectGalleryCarousel locale={locale} media={block.media} counter={counter} />
      </div>
    );
  }

  return (
    <div
      className={`project-page__gallery project-page__gallery--${arrangement} project-page__block project-page__block--gallery`}
    >
      {block.heading.trim() ? (
        <p className="project-page__gallery-heading">{block.heading}</p>
      ) : null}
      {block.media.map((media, index) => (
        <ProjectFigure
          key={media.id}
          locale={locale}
          media={media}
          number={counter.next()}
          driftOnFigure
          speed={galleryItemSpeed(arrangement, index, media.speed, block.motion)}
          arrive
        />
      ))}
    </div>
  );
}