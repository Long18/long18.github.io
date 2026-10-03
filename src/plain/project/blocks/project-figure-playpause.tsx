import type { Locale } from '../../../i18n';
import { t } from '../../../i18n';

export type ProjectFigurePlaypauseProps = {
  locale: Locale;
};

export function ProjectFigurePlaypause({ locale }: ProjectFigurePlaypauseProps) {
  return (
    <button
      type="button"
      className="project-page__playpause"
      data-playpause=""
      aria-label={t(locale, 'plain.project.media.play')}
    >
      <span aria-hidden="true">▶</span>
    </button>
  );
}