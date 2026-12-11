import { ArrowUp } from 'runeicons-react';

import { PillIcon } from './works/pill-icon';
import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { translate } from '../i18n/messages';
import { type PlainPage } from './plain-page-list';
import { PlainPageFrame } from './plain-page-frame';
import { PlainTopbar } from './plain-topbar';
import { MediaRevealOff } from '../components/media-load-reveal/media-reveal-off';
import { MediaFrame } from './project/media-frame';
import { figureShape } from './project/media-steps';
import { GamePlayer } from './project/game-player';
import { ProjectBlockView } from './project/project-block-view';
import { projectTimeline, publishedProjects } from './project/project-facts';
import { ProjectIntro } from './project/project-intro';
import { ProjectMotion } from './project/project-motion';
import { ProjectNext } from './project/project-next';
import { ProjectRail } from './project/project-rail';
import { ProjectViewer } from './project/project-viewer';
import { useProjectMediaTracking } from './project/use-project-media-tracking';
import { ProjectSection } from './project/project-section';
import { worksLabel } from './works/works-labels';
import '../styles/project-page.css';

const pad = (index: number) => String(index + 1).padStart(2, '0');

function HighlightCards({ highlights }: { highlights: { title: string; text: string }[] }) {
  return (
    <ul className="cards">
      {highlights.map((highlight) => (
        <li key={highlight.title}>
          <strong>{highlight.title}</strong>
          {highlight.text}
        </li>
      ))}
    </ul>
  );
}

export function ProjectPage({ page, snapshot }: { page: PlainPage; snapshot: ContentSnapshot }) {
  useProjectMediaTracking(page.slug ?? '');
  const published = publishedProjects(snapshot.projects);
  const index = published.findIndex((row) => row.slug === page.slug);
  const back = `${page.locale === 'vi' ? '/vi' : ''}/projects/`;
  if (index < 0) {
    return <PlainPageFrame title={page.slug ?? ''} page={page}>{null}</PlainPageFrame>;
  }
  const project = published[index];
  const nextIndex = (index + 1) % published.length;
  const next = published[nextIndex];
  const soon = translate(page.locale, 'hud.dock.comingSoon');
  const category = snapshot.categories.find((row) => row.id === project.category_id);
  const story = worksLabel(page.locale, 'story');
  const heroMedia = project.hero ?? project.cover;
  const heroAspect = figureShape(heroMedia?.width, heroMedia?.height, { block: false, drifts: false }).aspect;
  const sections = [
    ...(project.highlights.length ? [{ id: 'highlights', title: story }] : []),
    ...project.sections.map((section) => ({ id: section.slug, title: section.title })),
  ];
  return (
    <PlainPageFrame
      title={project.title}
      page={page}
      className="project"
      level={
        <>
          <b>{pad(index)}</b>
          {[category?.label, projectTimeline(project, page.locale)].filter(Boolean).join(' · ')}
        </>
      }
      before={
        <PlainTopbar
          page={page}
          backHref={back}
          backLabel={worksLabel(page.locale, 'works')}
          title={`${pad(index)} / ${String(published.length).padStart(2, '0')}`}
        />
      }
    >
      {project.headline ? <p className="headline">{project.headline}</p> : null}
      {sections.length ? (
        <ul className="chips" aria-label={worksLabel(page.locale, 'sections')}>
          {sections.map((section) => (
            <li key={section.id}>
              <a className="pill ink-pill" href={`#${section.id}`}>
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {/* The card's picture flies into the hero; a dissolve on top of that landing reads as a second, broken reveal. */}
      <MediaRevealOff.Provider value>
        <MediaFrame
          media={heroMedia}
          soon={soon}
          className="frame--hero project__hero"
          locale={page.locale}
          style={heroAspect ? { aspectRatio: heroAspect } : undefined}
        />
      </MediaRevealOff.Provider>
      <ProjectIntro project={project} locale={page.locale} />
      <div className="project__figures" style={{ ['--figure-label' as string]: `"${worksLabel(page.locale, 'figure')} "` }}>
        {project.highlights.length ? (
          <ProjectSection id="highlights" title={story} index={0}>
            <HighlightCards highlights={project.highlights} />
          </ProjectSection>
        ) : null}
        {project.sections.length ? (
          project.sections.map((section, sectionIndex) => (
            <ProjectSection
              key={section.id}
              id={section.slug}
              title={section.title}
              index={sectionIndex + (project.highlights.length ? 1 : 0)}
            >
              {section.blocks.map((block) => (
                <ProjectBlockView key={block.id} block={block} locale={page.locale} />
              ))}
            </ProjectSection>
          ))
        ) : project.highlights.length ? null : project.role ? (
          <ProjectSection id="story" title={worksLabel(page.locale, 'story')} index={0}>
            <p>{project.role}</p>
          </ProjectSection>
        ) : (
          <ProjectSection id="story" title={worksLabel(page.locale, 'story')} index={0}>
            <p className="soon">{soon}</p>
          </ProjectSection>
        )}
      </div>
      {published.length > 1 ? (
        <ProjectNext
          project={next}
          number={pad(nextIndex)}
          href={`${back}${next.slug}/`}
          label={worksLabel(page.locale, 'next')}
          soon={soon}
        />
      ) : null}
      <div className="bottom">
        <a className="pill ink-pill label back" href={back}>
          {worksLabel(page.locale, 'works')}
        </a>
        <a className="pill ink-pill label" href="#main">
          {worksLabel(page.locale, 'top')} <PillIcon icon={ArrowUp} />
        </a>
      </div>
      {sections.length ? <ProjectRail sections={sections} label={worksLabel(page.locale, 'sections')} /> : null}
      <ProjectViewer locale={page.locale} />
      {project.links.play ? <GamePlayer play={project.links.play} title={project.title} locale={page.locale} /> : null}
      <ProjectMotion key={project.slug} />
    </PlainPageFrame>
  );
}
