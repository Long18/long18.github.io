import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { STAGES } from '../../../src/content/stages';
import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import { HudRuler } from '../../../src/hud/ruler/hud-ruler';
import { toSegment } from '../../../src/engine/stages/empty-stage';
import { createEngineStore } from '../../../src/store/engine-store';

function readyLoading() {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return loading;
}

function engineAtStage(stageId: string) {
  const segments = STAGES.map((stage) => toSegment(stage));
  const engine = createEngine({
    segments,
    narrow: false,
    reducedMotion: false,
    loading: readyLoading(),
  });
  const target = STAGES.findIndex((s) => s.id === stageId);
  if (target > 0) {
    engine.dispatch({ type: 'jumpTo', stageId });
    engine.step(1);
  }
  return engine;
}

describe('HudRuler', () => {
  it('renders stage nav with aria label and jump buttons', () => {
    const engine = engineAtStage('player');
    const html = renderToString(
      <HudRuler
        store={createEngineStore(engine)}
        locale="en"
        menuOpen={false}
      />,
    );
    expect(html).toContain('aria-label="Stages"');
    expect(html).toContain('LV 01');
    expect(html).toContain('type="button"');
    expect((html.match(/ruler-track__major--solo/g) ?? []).length).toBe(1);
  });

  it('marks the current stage with aria-current', () => {
    const engine = engineAtStage('shipped');
    const html = renderToString(
      <HudRuler
        store={createEngineStore(engine)}
        locale="en"
        menuOpen={false}
      />,
    );
    expect(html).toContain('aria-current="step"');
    expect(html).toContain('aria-label="LV 02"');
  });

  it('announces jumping in Vietnamese when phase is jumping', () => {
    const engine = engineAtStage('player');
    engine.dispatch({ type: 'jumpTo', stageId: 'stack' });
    const html = renderToString(
      <HudRuler
        store={createEngineStore(engine)}
        locale="vi"
        menuOpen={false}
      />,
    );
    expect(html).toContain('Đang nhảy tới LV');
  });
});