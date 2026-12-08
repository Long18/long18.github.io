import { useEffect } from 'react';

import '../styles/explore-layer.css';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { onExploreOpen } from '@long18/stages/explore/explore-map-events';
import { arriveAtExplore } from '@long18/stages/explore/explore-reel';
import { pagePath } from '../app/page-transition';
import { usePageNavigate } from '../app/use-page-navigate';
import { useExperienceStore } from '../store/experience-store';
import { ExploreViewSwitch } from './explore-view-switch';
import { ProjectsLink } from './projects-link';
import type { StageView } from './stage-view-model';

export function ExploreLayer({ view }: { view: StageView }) {
  const locale = useExperienceStore((state) => state.locale);
  const go = usePageNavigate();
  // The layer mounts when stage 5 is reached: that arrival reels the card floor (no scroll needed)
  useEffect(() => arriveAtExplore(), []);
  useEffect(
    () =>
      onExploreOpen(({ id, cover }) => {
        const slug = loadSnapshot(locale).projects.find((project) => project.id === id)?.slug;
        if (slug) go(pagePath(locale, `/projects/${slug}/`), cover);
      }),
    // go is a fresh closure each render; it only wraps the router's navigate
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locale],
  );
  return (
    <div className="content explore">
      <div className="stage-bar">
        <ExploreViewSwitch locale={locale} />
        <ProjectsLink locale={locale} label={view.allProjects} trackId="explore-list" />
      </div>
      <ul className="tiles" aria-label={view.allLabel}>
        {view.tiles.map((tile) => (
          <li key={tile.slug}>
            <a className="tile ink-card" href={`/projects/${tile.slug}/`} data-track-id="explore-tile" data-track-event="project_opened" data-track-project-id={tile.slug}>
              <strong>{tile.title}</strong>
              <span className="ink-label">{tile.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
