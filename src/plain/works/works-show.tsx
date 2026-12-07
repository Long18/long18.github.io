import { ArrowRight } from 'runeicons-react';

import { PillIcon } from './pill-icon';
import { MediaFrame } from '../project/media-frame';
import type { WorksItem, WorksText } from './works-item';

/** The outcome line; a leading figure ("250K+ downloads…") is the accent, as in Port. */
function ShowResult({ text }: { text: string }) {
  const [, figure, rest] = /^(\S*\d\S*)(\s.*)?$/s.exec(text) ?? [];
  return <p className="show__result">{figure ? <><b>{figure}</b>{rest}</> : text}</p>;
}

/** Showcase layout: one wide article per project with media, text panel and highlight cards. */
export function WorksShow({ item, text }: { item: WorksItem; text: WorksText }) {
  const { project } = item;
  const media = project.cover ?? project.hero;
  return (
    <article className="show" data-category={item.categorySlug} data-number={item.number} data-title={project.title}>
      <header className="show__head">
        <p className="level level--flush label">
          <b>{item.number}</b>
          {project.title}
        </p>
        <h2>{project.headline}</h2>
        <p className="show__tags label">
          {item.tags.map((tag, index) => (
            <span key={index}>#{tag}</span>
          ))}
        </p>
      </header>
      <div className="show__body">
        <MediaFrame media={media} soon={text.soon} className="show__media">
          <span className="show__cap label">
            {project.title} · {item.year}
          </span>
        </MediaFrame>
        <div className="show__text ink-card">
          <p className="lead">{project.summary || project.headline}</p>
          <div>
            <p className="label muted">
              {text.roleLabel}: {item.role}
            </p>
            {project.outcome ? <ShowResult text={project.outcome} /> : null}
          </div>
          <a className="pill pill--solid" href={item.href} data-track-id="works-show-view" data-track-event="project_opened" data-track-project-id={item.project.slug}>
            {text.action} <PillIcon icon={ArrowRight} />
          </a>
        </div>
      </div>
      {project.highlights.length ? (
        <ul className="cards show__cards">
          {project.highlights.map((highlight, index) => (
            <li key={index}>
              <strong>{highlight.title}</strong>
              {highlight.text}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
