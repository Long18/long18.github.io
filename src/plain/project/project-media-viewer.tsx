import type { Locale } from '../../i18n';
import { t } from '../../i18n';

export type ProjectMediaViewerProps = {
  locale: Locale;
};

export function ProjectMediaViewer({ locale }: ProjectMediaViewerProps) {
  return (
    <dialog className="project-page__viewer" aria-label={t(locale, 'plain.project.viewer.aria')}>
      <div className="project-page__viewer-top">
        <span className="project-page__viewer-count" data-viewer-count="" />
        <button type="button" className="project-page__viewer-close" data-close="">
          {t(locale, 'plain.project.viewer.close')}
          <span aria-hidden="true"> ✕</span>
        </button>
      </div>
      <div className="project-page__viewer-stage" data-viewer-stage="" />
      <button
        type="button"
        className="project-page__viewer-nav project-page__viewer-nav--prev"
        data-step="-1"
        aria-label={t(locale, 'plain.project.carousel.prev')}
      >
        ←
      </button>
      <button
        type="button"
        className="project-page__viewer-nav project-page__viewer-nav--next"
        data-step="1"
        aria-label={t(locale, 'plain.project.carousel.next')}
      >
        →
      </button>
      <div className="project-page__viewer-bottom">
        <span className="project-page__viewer-caption" data-viewer-caption="" />
        <span className="project-page__viewer-hint">{t(locale, 'plain.project.viewer.hint')}</span>
      </div>
    </dialog>
  );
}