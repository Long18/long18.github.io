import type { CSSProperties } from 'react';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import { coverAssetPathForDevice } from '../../content/cover-platform';
import { stageCopy } from '../../content/stage-copy';
import type { ContentSnapshot } from '../../content/snapshot/snapshot-types';
import { projectCoverSrc } from '@long18/stages/project-cover-src';
import { shippedProjects } from '@long18/stages/shipped/shipped-projects';
import { projectYear } from '../project/project-facts';
import '../../styles/shipped-shelf.css';

/**
 * Stage 3's shelf on About: the featured projects (admin's shipped stage) as a fanned hand of foil cards with their
 * covers, each opening its project page. Every word comes from the shipped stage copy or the project rows.
 */
export function ShippedShelf({ snapshot, locale }: { snapshot: ContentSnapshot; locale: 'en' | 'vi' }) {
  const projects = shippedProjects(snapshot);
  if (projects.length === 0) return null;
  const copy = stageCopy(snapshot, locale, 'shipped');
  const base = `${locale === 'vi' ? '/vi' : ''}/projects/`;
  return (
    <section className="shelf" aria-labelledby="shelf-title">
      <p className="label shelf__eyebrow">
        {copy['game-label']} · {projects.length}
      </p>
      <h2 id="shelf-title" className="shelf__title">
        {copy.headline}
      </h2>
      {copy.subtitle ? <p className="shelf__lead">{copy.subtitle}</p> : null}
      <ol className="shelf__hand" style={{ '--count': projects.length } as CSSProperties}>
        {projects.map((project, i) => {
          const cover = coverAssetPathForDevice(projectCoverSrc(project));
          return (
            <li key={project.id} className="shelf__slot" style={{ '--i': i } as CSSProperties}>
              <a className="shelf__card" href={`${base}${project.slug}/`}>
                {cover ? (
                  <MediaLoadReveal seed={project.id} className="shelf__cover-wrap">
                    <img className="shelf__cover" src={cover} alt="" loading="lazy" />
                  </MediaLoadReveal>
                ) : null}
                <span className="shelf__foil" aria-hidden="true" />
                <span className="shelf__meta">
                  <span className="label">{projectYear(project)}</span>
                  <b className="shelf__name">{project.title}</b>
                  <span className="shelf__summary">{copy[`card-${i + 1}-summary`] || project.summary}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
      {copy['all-projects'] ? (
        <a className="shelf__all" href={base}>
          {copy['all-projects']}
        </a>
      ) : null}
    </section>
  );
}
