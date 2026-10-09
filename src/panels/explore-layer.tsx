import { useEffect, useState } from 'react';

import '../styles/explore-layer.css';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { onExploreOpen } from '../engine/stages/explore/explore-map-events';
import { translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';
import { StageHeadline } from './stage-headline';
import type { StageView } from './stage-view-model';

type ExploreView = Extract<StageView, { kind: 'explore' }>;

export function ExploreLayer({ view }: { view: ExploreView }) {
  const locale = useExperienceStore((state) => state.locale);
  const [list, setList] = useState(false);
  useEffect(
    () =>
      onExploreOpen(({ id }) => {
        const slug = loadSnapshot(locale).projects.find((project) => project.id === id)?.slug;
        if (slug) window.location.assign(`/projects/${slug}/`);
      }),
    [locale],
  );
  return (
    <div className="content explore" data-view={list ? 'list' : 'city'}>
      <StageHeadline view={view} />
      <div className="explore__bar">
        <button
          className="explore__view ink-pill ink-label"
          type="button"
          aria-pressed={list}
          onClick={() => setList((open) => !open)}
        >
          {translate(locale, list ? 'explore.map' : 'explore.list')}
        </button>
      </div>
      <ul className="tiles" aria-label={view.allLabel}>
        {view.tiles.map((tile) => (
          <li key={tile.slug}>
            <a className="tile ink-card" href={`/projects/${tile.slug}/`}>
              <strong>{tile.title}</strong>
              <span className="ink-label">{tile.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
