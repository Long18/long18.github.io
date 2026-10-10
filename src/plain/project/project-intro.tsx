import { ArrowUpRight } from 'runeicons-react';

import { PillIcon } from '../works/pill-icon';
import type { ResolvedProject } from '../../content/snapshot/snapshot-types';
import { projectFacts, projectLinks } from './project-facts';

/** Lead, outbound links and the facts panel under the hero. */
export function ProjectIntro({ project, locale }: { project: ResolvedProject; locale: 'en' | 'vi' }) {
  const links = projectLinks(project, locale);
  const lead = project.summary && project.summary !== project.headline ? project.summary : '';
  return (
    <div className="intro">
      <div data-arrive="">
        {lead ? <p className="lead">{lead}</p> : null}
        {links.length ? (
          <div className="links">
            {links.map((link, index) => (
              <a key={link.href} className={index === 0 ? 'pill pill--solid' : 'pill ink-pill'} href={link.href} rel="noopener">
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
