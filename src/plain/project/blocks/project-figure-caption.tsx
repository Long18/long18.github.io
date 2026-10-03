import type { Locale } from '../../../i18n';
import { PlainOptionalText } from '../../plain-optional-text';
import { projectFigureLabel } from '../project-figure-label';

export type ProjectFigureCaptionProps = {
  locale: Locale;
  number: number;
  caption: string;
};

export function ProjectFigureCaption({ locale, number, caption }: ProjectFigureCaptionProps) {
  return (
    <figcaption className="project-page__caption">
      <strong>{projectFigureLabel(locale, number)}</strong>
      <PlainOptionalText locale={locale} value={caption} />
    </figcaption>
  );
}