import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import type { Segment } from '../../../src/engine/core/timeline/timeline';
import { HudLoader } from '../../../src/hud/gate/hud-loader';
import { createEngineStore } from '../../../src/store/engine-store';

function noopSegment(
  partial: Pick<Segment, 'id' | 'kind' | 'length'>,
): Segment {
  const noop = () => {};
  return {
    enter: noop,
    scrub: noop,
    update: noop,
    teardown: noop,
    tone: 'dark',
    ...partial,
  };
}

describe('HudLoader', () => {
  it('renders nothing after loading completes', () => {
    const loading = createLoadingState();
    loading.register('boot');
    loading.done('boot');
    const engine = createEngine({
      segments: [noopSegment({ id: 'play', kind: 'stage', length: 100 })],
      narrow: false,
      reducedMotion: false,
      loading,
    });
    const html = renderToString(
      <HudLoader store={createEngineStore(engine)} locale="en" />,
    );
    expect(html).toBe('');
  });

  it('shows a padded counter and labels while loading', () => {
    const loading = createLoadingState();
    loading.register('scene');
    loading.progress('scene', 0.42);
    const engine = createEngine({
      segments: [noopSegment({ id: 'play', kind: 'stage', length: 100 })],
      narrow: false,
      reducedMotion: false,
      loading,
    });
    const html = renderToString(
      <HudLoader store={createEngineStore(engine)} locale="en" />,
    );
    expect(html).toContain('>42<');
    expect(html).toContain('loading');
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-label="Loading"');
  });
});