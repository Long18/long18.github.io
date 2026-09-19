import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import type { Segment } from '../../../src/engine/core/timeline/timeline';
import { HudDock } from '../../../src/hud/dock/hud-dock';
import { t } from '../../../src/i18n';
import { createEngineStore } from '../../../src/store/engine-store';

function readyLoading() {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return loading;
}

function noopSegment(
  partial: Pick<Segment, 'id' | 'kind' | 'length'>,
): Segment {
  const noop = () => {};
  return {
    enter: noop,
    scrub: noop,
    update: noop,
    teardown: noop,
    tone: 'light',
    ...partial,
  };
}

function dockStore() {
  const engine = createEngine({
    segments: [noopSegment({ id: 'player', kind: 'stage', length: 100 })],
    narrow: false,
    reducedMotion: false,
    loading: readyLoading(),
  });
  return createEngineStore(engine);
}

describe('HudDock', () => {
  it('renders mark, contact CTA, and a collapsed menu with labels', () => {
    const store = dockStore();
    const html = renderToString(<HudDock store={store} locale="en" />);

    expect(html).toContain(`aria-label="${t('en', 'hud.dock.mark.aria')}"`);
    expect(html).toContain('src="/favicon.ico"');
    expect(html).toContain('href="#contact"');
    expect(html).toContain(t('en', 'hud.dock.cta'));
    expect(html).toContain(`aria-label="${t('en', 'hud.dock.menu.aria')}"`);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain(t('en', 'hud.dock.menu.about'));
    expect(html).toContain(t('en', 'hud.dock.menu.projects'));
  });

  it('localizes dock strings for Vietnamese', () => {
    const store = dockStore();
    const html = renderToString(<HudDock store={store} locale="vi" />);
    expect(html).toContain(t('vi', 'hud.dock.cta'));
    expect(html).toContain(`aria-label="${t('vi', 'hud.dock.menu.aria')}"`);
  });
});