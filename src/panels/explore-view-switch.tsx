import { setExploreMode, type ExploreMode } from '@long18/stages/explore/explore-mode';
import { useExploreMode } from '@long18/stages/explore/use-explore-mode';

import { translate, type Locale } from '../i18n/messages';

const VIEWS: readonly ExploreMode[] = ['cards', 'map'];

/** Explore's two views side by side in one glass track; the one on screen is filled. */
export function ExploreViewSwitch({ locale }: { locale: Locale }) {
  const mode = useExploreMode();
  return (
    <div className="stage-bar__switch" role="group" aria-label={translate(locale, 'explore.view')}>
      {VIEWS.map((view) => (
        <button
          key={view}
          className="stage-bar__option"
          type="button"
          aria-pressed={mode === view}
          data-track-id={mode === view ? undefined : 'explore-view'}
          data-track-event="works_layout_changed"
          data-track-layout={view}
          onClick={() => setExploreMode(view)}
        >
          {translate(locale, view === 'map' ? 'explore.map' : 'explore.cards')}
        </button>
      ))}
    </div>
  );
}
