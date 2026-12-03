import { useMemo } from 'react';

import { CardFloor } from '../../../components/cards/card-floor';
import { cardLabels } from '../../../components/cards/card-labels';
import { stageCopy } from '../../../content/stage-copy';
import { translate } from '../../../i18n/messages';
import type { StageContext } from '../stage-view';
import { exploreCardItems } from './explore-card-items';
import { emitExploreOpen } from './explore-map-events';
import { useExploreArrivals } from './explore-reel';

/**
 * Stage 5, default view: the projects as playing cards on a tilted, endless floor, inside the same inked frame as the
 * map. Picking a card and pressing "Open the project" asks the explore panel to open it with this card's picture as the
 * shared `project-cover`, exactly like the map's marker card.
 */
export function ExploreCards({ ctx }: { ctx: StageContext }) {
  const { snapshot, locale } = ctx;
  const { items, order } = useMemo(() => exploreCardItems(snapshot, locale), [snapshot, locale]);
  const action = stageCopy(snapshot, locale, 'shipped').action || translate(locale, 'cards.open');
  const labels = useMemo(() => cardLabels(locale, action), [locale, action]);
  // Reaching stage 5 reels the floor, with no scroll needed (one spin per arrival).
  const reelKey = useExploreArrivals();
  return (
    <div className="explore-map explore-map--cards" data-tier={ctx.tier}>
      <CardFloor
        items={items}
        labels={labels}
        label={translate(locale, 'explore.cards')}
        mark={translate(locale, 'hud.loader.word')}
        categoryOrder={order}
        fit="screen"
        reelKey={reelKey}
        onOpen={(item, cover) => emitExploreOpen({ id: item.id, cover })}
      />
    </div>
  );
}
