import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import type { Segment } from '../../../src/engine/core/timeline/timeline';
import { loadSnapshot } from '../../../src/content/snapshot/load-snapshot';
import { HudDock } from '../../../src/hud/dock/hud-dock';
import { routePath } from '../../../src/plain/routes';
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

const noop = () => {};

describe('HudDock', () => {
  it('renders mark, contact CTA, and menu links to plain routes', () => {
    const store = dockStore();
    const snapshot = loadSnapshot('en');
    const html = renderToString(
      <HudDock
        store={store}
        locale="en"
        snapshot={snapshot}
        narrow={false}
        menuOpen
        onMenuOpenChange={noop}
        onContactOpen={noop}
        onLocaleChange={noop}
        contactTriggerRef={{ current: null }}
      />,
    );

    expect(html).toContain(`aria-label="${t('en', 'hud.dock.mark.aria')}"`);
    expect(html).toContain('hud-dock__mark');
    expect(html).toContain('hud-dock__cta');
    expect(html).toContain('>L<');
    expect(html).toContain(t('en', 'hud.dock.cta'));
    expect(html).toContain(`href="${routePath('about', 'en')}"`);
    expect(html).toContain(`aria-label="${t('en', 'hud.dock.menu.aria')}"`);
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain(t('en', 'hud.dock.menu.about'));
    expect(html).toContain(t('en', 'hud.dock.menu.projects'));
  });

  it('localizes dock strings for Vietnamese', () => {
    const store = dockStore();
    const snapshot = loadSnapshot('vi');
    const html = renderToString(
      <HudDock
        store={store}
        locale="vi"
        snapshot={snapshot}
        narrow={false}
        menuOpen={false}
        onMenuOpenChange={noop}
        onContactOpen={noop}
        onLocaleChange={noop}
        contactTriggerRef={{ current: null }}
      />,
    );
    expect(html).toContain(t('vi', 'hud.dock.cta'));
    expect(html).toContain(`aria-label="${t('vi', 'hud.dock.menu.aria')}"`);
    expect(html).toContain(`href="${routePath('about', 'vi')}"`);
  });
});