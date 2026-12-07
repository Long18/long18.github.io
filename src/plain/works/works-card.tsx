import { ArrowUpRight } from 'runeicons-react';

import { PillIcon } from './pill-icon';
import { MediaFrame } from '../project/media-frame';
import type { WorksItem, WorksText } from './works-item';

/** Grid layout card: still (opens the quick look), number badge, name and year, summary, tags and View. */
export function WorksCard({
  item,
  text,
  lookLabel,
  onLook,
}: {
  item: WorksItem;
  text: WorksText;
  lookLabel: string;
  onLook: (item: WorksItem) => void;
}) {
  const { project } = item;
  return (
    <li data-category={item.categorySlug} data-number={item.number} data-title={project.title}>
      <article className="card ink-card">
        <MediaFrame media={project.cover ?? project.hero} soon={text.soon} still>
          <span className="badge ink-card label">{item.number}</span>
          <button
            className="card__look"
            type="button"
            aria-label={`${lookLabel}: ${project.title}`}
            onClick={() => onLook(item)}
            data-track-id="works-look"
            data-track-event="project_quick_look_opened"
            data-track-project-id={project.slug}
          />
        </MediaFrame>
        <div className="card__meta">
          <span className="card__name" title={project.title}>
            {project.title}
          </span>
          <span className="label muted">{item.year}</span>
        </div>
        <p className="card__sub">{project.summary || project.headline}</p>
        <div className="card__foot">
          <span className="label muted">{item.tags.map((tag) => `#${tag}`).join(' ')}</span>
          <a className="pill pill--solid" href={item.href} data-track-id="works-view" data-track-event="project_opened" data-track-project-id={project.slug}>
            {text.view} <PillIcon icon={ArrowUpRight} />
          </a>
        </div>
      </article>
    </li>
  );
}
