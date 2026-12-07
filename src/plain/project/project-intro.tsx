import { ArrowUpRight, Play } from 'runeicons-react';

import { PillIcon } from '../works/pill-icon';
import type { ResolvedProject } from '../../content/snapshot/snapshot-types';
import { clientLabel } from './client-labels';
import { projectFacts, projectLinks } from './project-facts';

/** Lead, outbound links and the facts panel under the hero. */
export function ProjectIntro({ project, locale }: { project: ResolvedProject; locale: 'en' | 'vi' }) {
  const links = projectLinks(project, locale);
  const play = project.links.play;
  const lead = project.summary && project.summary !== project.headline ? project.summary : '';
  return (
    <div className="intro">
      <div data-arrive="">
        {lead ? <p className="lead">{lead}</p> : null}
        {play || links.length ? (
          <div className="links">
            {/* Without JavaScript this is a plain link to the game page; GamePlayer opens it in the page. */}
            {play ? (
              <a className="pill pill--solid" href={play} data-play="">
                {clientLabel(locale, 'playGame')} <PillIcon icon={Play} />
              </a>
            ) : null}
            {links.map((link, index) => (
              <a
                key={link.href}
                className={index === 0 && !play ? 'pill pill--solid' : 'pill ink-pill'}
                href={link.href}
                rel="noopener"
                data-track-id={`project-${link.kind}`}
                data-track-event="project_link_clicked"
                data-track-kind={link.kind}
                data-track-project-id={project.slug}
              >
                {link.label} <PillIcon icon={ArrowUpRight} />
              </a>
            ))}
          </div>
        ) : null}
      </div>
      <dl className="facts ink-card" data-arrive="">
        {projectFacts(project, locale).map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.soon ? <span className="soon">{fact.value}</span> : fact.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
