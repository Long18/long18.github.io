import { ArrowRight } from 'runeicons-react';

import { PillIcon } from './pill-icon';
import { MediaFrame } from '../project/media-frame';
import type { DeckDepth } from './works-deck-state';
import type { WorksItem, WorksText } from './works-item';

/** One deck card: front (still, position, name, year) and back (meta, title, headline, highlights, role, open). */
export function WorksDeckCard({
  item,
  text,
  pos,
  depth,
  z,
  flipped,
}: {
  item: WorksItem;
  text: WorksText;
  pos: string;
  depth: DeckDepth;
  z: number;
  flipped: boolean;
}) {
  const { project } = item;
  return (
    <article
      className={flipped ? 'deck__card is-flipped' : 'deck__card'}
      data-category={item.categorySlug}
      data-number={item.number}
      data-title={project.title}
      data-depth={depth}
      style={{ zIndex: z }}
      inert={depth !== '0'}
    >
      <div className="deck__inner">
        <div className="deck__face deck__face--front">
          <MediaFrame media={project.cover ?? project.hero} soon={text.soon} still />
          <div className="deck__front-meta">
            <div>
              <span className="label muted">{pos}</span>
              <div className="card__name">{project.title}</div>
            </div>
            <span className="label muted">{item.year}</span>
          </div>
        </div>
        <div className="deck__face deck__face--back">
          <p className="label">{[item.category, project.engine, item.year].filter(Boolean).join(' · ')}</p>
          <h3>{project.title}</h3>
          <p>{project.headline}</p>
          {project.highlights.length ? (
            <ul>
              {project.highlights.map((highlight, index) => (
                <li key={index}>{highlight.title}</li>
              ))}
            </ul>
          ) : null}
          <p className="label">
            {text.roleLabel}: {item.role}
          </p>
          <a className="pill pill--solid" href={item.href} data-track-id="works-deck-view" data-track-event="project_opened" data-track-project-id={item.project.slug}>
            {text.action} <PillIcon icon={ArrowRight} />
          </a>
        </div>
      </div>
    </article>
  );
}
