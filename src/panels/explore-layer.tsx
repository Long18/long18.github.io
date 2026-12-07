import { useEffect } from 'react';

import '../styles/explore-layer.css';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { onExploreOpen } from '@long18/stages/explore/explore-map-events';
import { arriveAtExplore } from '@long18/stages/explore/explore-reel';
import { setExploreMode } from '@long18/stages/explore/explore-mode';
import { useExploreMode } from '@long18/stages/explore/use-explore-mode';
import { pagePath } from '../app/page-transition';
import { usePageNavigate } from '../app/use-page-navigate';
import { translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';
import { StageTitle } from './stage-title';
import type { StageView } from './stage-view-model';

export function ExploreLayer({ view }: { view: StageView }) {
  const locale = useExperienceStore((state) => state.locale);
  const go = usePageNavigate();
  const projects = pagePath(locale, '/projects/');
  const mode = useExploreMode();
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
      <StageTitle view={view} />
      <div className="explore__bar">
        <button
          className="explore__view ink-pill ink-label"
          type="button"
          aria-pressed={mode === 'map'}
          data-track-id="explore-view"
          data-track-event="works_layout_changed"
          data-track-layout={mode === 'map' ? 'cards' : 'map'}
          onClick={() => setExploreMode(mode === 'map' ? 'cards' : 'map')}
        >
          {translate(locale, mode === 'map' ? 'explore.cards' : 'explore.map')}
        </button>
        <a
          className="explore__view ink-pill ink-label"
          href={projects}
          data-track-id="explore-list"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();
            go(projects);
          }}
        >
          {translate(locale, 'explore.list')}
        </a>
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
