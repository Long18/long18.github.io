import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { HudPlainOffer } from '../../src/hud/a11y/hud-plain-offer';
import { HudSound } from '../../src/hud/dock/hud-sound';
import { createEngineStore } from '../../src/store/engine-store';
import { createEngine } from '../../src/engine/core/engine/engine';
import { createLoadingState } from '../../src/engine/core/loading/loading-state';
import type { Segment } from '../../src/engine/core/timeline/timeline';
import { ContactDialog } from '../../src/panels/contact/contact-dialog';
import { ExploreDeck } from '../../src/panels/explore/explore-deck';
import { t } from '../../src/i18n';

function soundStore() {
  const noop = () => {};
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  const segment: Segment = {
    id: 'player',
    kind: 'stage',
    length: 100,
    enter: noop,
    scrub: noop,
    update: noop,
    teardown: noop,
    tone: 'light',
  };
  return createEngineStore(
    createEngine({
      segments: [segment],
      narrow: false,
      reducedMotion: false,
      loading,
    }),
  );
}

describe('interface icons with labels', () => {
  it('renders HudSound with aria-label', () => {
    const html = renderToString(
      <HudSound store={soundStore()} locale="en" />,
    );
    expect(html).toContain(`aria-label="${t('en', 'hud.sound.label')}"`);
    expect(html).toContain('<svg');
  });

  it('renders HudPlainOffer dismiss with aria-label', () => {
    const html = renderToString(<HudPlainOffer locale="en" />);
    expect(html).toContain(`aria-label="${t('en', 'hud.plainOffer.close')}"`);
    expect(html).toContain('<svg');
  });

  it('renders ContactDialog close with visible label', () => {
    const snapshot = loadSnapshot('en');
    const html = renderToString(
      <ContactDialog
        locale="en"
        snapshot={snapshot}
        open
        onClose={() => {}}
        returnFocusRef={{ current: null }}
      />,
    );
    expect(html).toContain(t('en', 'panels.explore.card.close'));
    expect(html).toContain('<svg');
  });

  it('renders ExploreDeck prev/next labels', () => {
    const projects = loadSnapshot('en').projects.slice(0, 2);
    const html = renderToString(
      <ExploreDeck
        locale="en"
        projects={projects}
        index={0}
        ariaLabel="deck"
        onIndexChange={() => {}}
        onOpenProject={() => {}}
      />,
    );
    expect(html).toContain(t('en', 'panels.explore.deck.prev'));
    expect(html).toContain(t('en', 'panels.explore.deck.next'));
    expect(html.match(/<svg/g)?.length).toBeGreaterThanOrEqual(2);
  });
});