import { useMemo } from 'react';

import '../styles/zero-floor-backdrop.css';
import { CardFloor } from '../components/cards/card-floor';
import { cardLabels } from '../components/cards/card-labels';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { exploreCardItems } from '../engine/stages/explore/explore-card-items';
import { translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';

const STAGE4 = 3; // stage index of Zero's cloud flight

/**
 * The owner's card floor under the world canvas during stage 4, in place of Zero's aerial city (owner, 2026-11-27): the
 * clouds part onto the same floor the explorer opens on. Picture only: no pointer, hidden from assistive tech.
 */
export function ZeroFloorBackdrop() {
  const locale = useExperienceStore((state) => state.locale);
  const on = useExperienceStore((state) => state.snapshot.phase === 'running' && state.snapshot.stageIndex === STAGE4);
  const snapshot = loadSnapshot(locale);
  const { items, order } = useMemo(() => exploreCardItems(snapshot, locale), [snapshot, locale]);
  const labels = useMemo(() => cardLabels(locale, translate(locale, 'cards.open')), [locale]);
  if (!on) return null;
  return (
    <div className="zero-floor-backdrop" aria-hidden="true" inert>
      <CardFloor
        items={items}
        labels={labels}
        label={translate(locale, 'explore.cards')}
        mark={translate(locale, 'hud.loader.word')}
        categoryOrder={order}
        fit="screen"
      />
    </div>
  );
}
