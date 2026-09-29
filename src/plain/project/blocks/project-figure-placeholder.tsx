import type { ResolvedProjectMedia } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import { PlainOptionalText } from '../../plain-optional-text';
import type { FigureCounter } from '../project-figure-counter';
import { projectFigureLabel } from '../project-figure-label';

export type ProjectFigurePlaceholderProps = {
  locale: Locale;
  media: ResolvedProjectMedia;
  counter: FigureCounter;
  narrow?: boolean;
};

export function ProjectFigurePlaceholder({
  locale,
  media,
  counter,
  narrow,
}: ProjectFigurePlaceholderProps) {
  const number = counter.next();
  const width = media.width ?? 1600;
  const height = media.height ?? 1000;
  const frameClass = narrow
    ? 'project-page__frame project-page__frame--narrow'
    : 'project-page__frame';

  return (
    <figure className="project-page__figure">
      <div
        className={frameClass}
        style={{ aspectRatio: `${width} / ${height}` }}
        data-placeholder={media.kind}
      >
        <div className="project-page__placeholder" aria-hidden="true" />
      </div>
      <figcaption className="project-page__caption">
        <strong>{projectFigureLabel(locale, number)}</strong>
        <PlainOptionalText locale={locale} value={media.caption} />
      </figcaption>
    </figure>
  );
}