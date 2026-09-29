import type { ResolvedProjectBlock } from '../../../content/snapshot/group-project-page';
import type { Locale } from '../../../i18n';
import { t } from '../../../i18n';
import { PlainOptionalText } from '../../plain-optional-text';
import type { FigureCounter } from '../project-figure-counter';
import { projectFigureLabel } from '../project-figure-label';

export type ProjectBlockEmbedProps = {
  locale: Locale;
  block: ResolvedProjectBlock;
  counter: FigureCounter;
};

export function ProjectBlockEmbed({ locale, block, counter }: ProjectBlockEmbedProps) {
  const media = block.media[0];
  const number = counter.next();
  const width = media?.width ?? 640;
  const height = media?.height ?? 360;
  const poster = media?.poster_path ?? media?.path ?? null;
  const href = media?.asset_path ?? block.body.trim() ?? '';

  return (
    <figure className="project-page__figure project-page__figure--embed">
      <div
        className="project-page__frame"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        {poster ? (
          <img
            src={poster}
            alt=""
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="project-page__frame-empty" aria-hidden="true" />
        )}
        {href ? (
          <a
            className="project-page__embed-link"
            href={href}
            rel="noopener noreferrer"
          >
            {t(locale, 'plain.project.embed.open')}
          </a>
        ) : null}
      </div>
      <figcaption className="project-page__caption">
        <strong>{projectFigureLabel(locale, number)}</strong>
        {media ? (
          <PlainOptionalText locale={locale} value={media.caption} />
        ) : null}
      </figcaption>
    </figure>
  );
}