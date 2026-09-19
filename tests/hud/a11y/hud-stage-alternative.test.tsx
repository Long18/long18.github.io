import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { STAGES } from '../../../src/content/stages';
import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import { toSegment } from '../../../src/engine/stages/empty-stage';
import { HudStageAlternative } from '../../../src/hud/a11y/hud-stage-alternative';
import { routePath } from '../../../src/plain/routes';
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

describe('HudStageAlternative', () => {
  it('names the stage and links to the plain path in English', () => {
    const stageId = 'shipped';
    const html = renderToString(
      <HudStageAlternative
        store={createEngineStore(engineAtStage(stageId))}
        locale="en"
      />,
    );
    const stage = STAGES.find((row) => row.id === stageId)!;
    expect(html).toContain(stage.title.en);
    expect(html).toContain(routePath(stage.plainRoute ?? 'home', 'en'));
  });

  it('names the stage and links to the plain path in Vietnamese', () => {
    const stageId = 'stack';
    const html = renderToString(
      <HudStageAlternative
        store={createEngineStore(engineAtStage(stageId))}
        locale="vi"
      />,
    );
    const stage = STAGES.find((row) => row.id === stageId)!;
    expect(html).toContain(stage.title.vi);
    expect(html).toContain(routePath(stage.plainRoute ?? 'home', 'vi'));
  });
});