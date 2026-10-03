import type { ResolvedProjectMedia } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import { t } from '../../../i18n';
import type { FigureCounter } from '../project-figure-counter';
import { ProjectFigure } from './project-figure';

export type ProjectGalleryCarouselProps = {
  locale: Locale;
  media: ResolvedProjectMedia[];
  counter: FigureCounter;
};

export function ProjectGalleryCarousel({ locale, media, counter }: ProjectGalleryCarouselProps) {
  return (
    <div
      className="project-page__carousel"
      data-carousel=""
      aria-roledescription="carousel"
      aria-label={t(locale, 'plain.project.carousel.aria')}
    >
      <div className="project-page__carousel-track">
        {media.map((item) => (
          <ProjectFigure
            key={item.id}
            locale={locale}
            media={item}
            number={counter.next()}
            arrive
          />
        ))}
      </div>
      <div className="project-page__carousel-bar">
        <span className="project-page__carousel-caption" aria-live="polite" />
        <span className="project-page__carousel-buttons">
          <button
            type="button"
            className="project-page__carousel-step"
            data-carousel-step="-1"
            aria-label={t(locale, 'plain.project.carousel.prev')}
          >
            ←
          </button>
          <span className="project-page__carousel-count" data-carousel-count="" />
          <button
            type="button"
            className="project-page__carousel-step"
            data-carousel-step="1"
            aria-label={t(locale, 'plain.project.carousel.next')}
          >
            →
          </button>
        </span>
      </div>
    </div>
  );
}