import type { CSSProperties, ReactNode } from 'react';

import type { Locale } from '../../../i18n';
import type { ProjectViewerKind } from '../project-media-view';
import { viewerOpenLabel } from '../project-viewer-label';
import { ProjectFigureCaption } from './project-figure-caption';

export type ProjectFigureShellProps = {
  locale: Locale;
  number: number;
  caption: string;
  frameClassName: string;
  frameStyle?: CSSProperties;
  viewKind: ProjectViewerKind;
  viewSrc: string;
  viewPoster: string;
  viewCaption: string;
  driftOnFrame?: boolean;
  speed?: string | null;
  arrive?: boolean;
  children: ReactNode;
};

export function ProjectFigureShell({
  locale,
  number,
  caption,
  frameClassName,
  frameStyle,
  viewKind,
  viewSrc,
  viewPoster,
  viewCaption,
  driftOnFrame,
  speed,
  arrive,
  children,
}: ProjectFigureShellProps) {
  const figureProps: Record<string, string> = {};
  if (driftOnFrame && speed) {
    figureProps['data-speed'] = speed;
  }
  if (arrive) {
    figureProps['data-arrive'] = 'true';
  }

  return (
    <figure className="project-page__figure" {...figureProps}>
      <div
        className={frameClassName}
        style={frameStyle}
        data-view=""
        data-kind={viewKind}
        data-src={viewSrc}
        data-poster={viewPoster}
        data-caption={viewCaption}
      >
        {children}
        <button
          type="button"
          className="project-page__open"
          aria-label={viewerOpenLabel(locale, viewCaption)}
        />
      </div>
      <ProjectFigureCaption locale={locale} number={number} caption={caption} />
    </figure>
  );
}