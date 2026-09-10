import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { STAGES } from '../../../src/content/stages';
import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import { HudTimeline } from '../../../src/hud/ruler/hud-timeline';
import { toSegment } from '../../../src/engine/stages/empty-stage';
import { createEngineStore } from '../../../src/store/engine-store';

function readyLoading() {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return loading;
}

describe('HudTimeline', () => {
  it('renders one bar per stage and the active title in English', () => {
    const engine = createEngine({
      segments: STAGES.map((stage) => toSegment(stage)),
      narrow: true,
      reducedMotion: false,
      loading: readyLoading(),
    });
    const html = renderToString(
      <HudTimeline store={createEngineStore(engine)} locale="en" />,
    );
    expect(html).toContain('aria-label="Stage progress"');
    expect(html).toContain('Press start');
    expect(html.match(/rounded-\[var\(--radius-pill\)\]/g)?.length).toBe(
      STAGES.length,
    );
  });

  it('shows the Vietnamese title for the active stage', () => {
    const segments = STAGES.map((stage) => toSegment(stage));
    const engine = createEngine({
      segments,
      narrow: true,
      reducedMotion: false,
      loading: readyLoading(),
    });
    engine.dispatch({ type: 'jumpTo', stageId: 'player' });
    engine.step(1);
    const html = renderToString(
      <HudTimeline store={createEngineStore(engine)} locale="vi" />,
    );
    expect(html).toContain('Player');
  });
});