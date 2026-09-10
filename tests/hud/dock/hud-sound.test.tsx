import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import type { Segment } from '../../../src/engine/core/timeline/timeline';
import { HudSound } from '../../../src/hud/dock/hud-sound';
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

function soundStore() {
  const engine = createEngine({
    segments: [noopSegment({ id: 'player', kind: 'stage', length: 100 })],
    narrow: false,
    reducedMotion: false,
    loading: readyLoading(),
  });
  return createEngineStore(engine);
}

describe('HudSound', () => {
  it('labels the control when sound is off', () => {
    const html = renderToString(
      <HudSound store={soundStore()} locale="en" />,
    );
    expect(html).toContain(`aria-label="${t('en', 'hud.sound.label')}"`);
    expect(html).toContain('aria-pressed="false"');
  });

  it('sets aria-pressed when snapshot.soundOn is true', () => {
    const engine = createEngine({
      segments: [noopSegment({ id: 'player', kind: 'stage', length: 100 })],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    engine.dispatch({ type: 'setSound', on: true });
    const store = createEngineStore(engine);
    const html = renderToString(<HudSound store={store} locale="vi" />);
    expect(html).toContain(`aria-label="${t('vi', 'hud.sound.label')}"`);
    expect(html).toContain('aria-pressed="true"');
  });
});