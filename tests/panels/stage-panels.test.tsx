import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { createEngine } from '../../src/engine/core/engine/engine';
import { createLoadingState } from '../../src/engine/core/loading/loading-state';
import type { Segment } from '../../src/engine/core/timeline/timeline';
import { STAGES } from '../../src/content/stages';
import { StagePanels } from '../../src/panels/stage-panels';
import { createEngineStore } from '../../src/store/engine-store';

function readyLoading() {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  for (const stage of STAGES) {
    loading.register(`stage:${stage.id}`);
    loading.done(`stage:${stage.id}`);
  }
  return loading;
}

function segmentFor(id: string, tone: 'dark' | 'light'): Segment {
  const stage = STAGES.find((s) => s.id === id)!;
  const noop = () => {};
  return {
    id: stage.id,
    kind: stage.kind,
    length: stage.lengthVh,
    tone,
    enter: noop,
    scrub: noop,
    update: noop,
    teardown: noop,
  };
}

function engineAtStage(stageId: string, localTarget: number) {
  const stage = STAGES.find((s) => s.id === stageId)!;
  const engine = createEngine({
    segments: [segmentFor(stageId, stage.tone)],
    narrow: false,
    reducedMotion: false,
    loading: readyLoading(),
  });
  for (let i = 0; i < 400; i += 1) {
    engine.scrollBy(stage.lengthVh * 0.025);
    engine.step(1 / 60);
    if (engine.getSnapshot().localProgress >= localTarget - 0.02) {
      break;
    }
  }
  return engine;
}

describe('StagePanels', () => {
  it.each([
    ['player', 0.5, 'en', 'I build games'],
    ['player', 0.5, 'vi', 'Tôi cook game'],
    ['shipped', 0.5, 'en', 'Ice Breaking Battle'],
    ['timeline', 0.5, 'vi', 'Game mobile'],
  ] as const)('renders expected copy for %s at %s (%s)', (stageId, local, locale, needle) => {
    const engine = engineAtStage(stageId, local);
    const store = createEngineStore(engine);
    const html = renderToString(
      <StagePanels store={store} locale={locale} reducedMotion />,
    );
    expect(html).toContain(needle);
  });

  it('hides profile card before its beat on player', () => {
    const engine = engineAtStage('player', 0.1);
    const store = createEngineStore(engine);
    const html = renderToString(
      <StagePanels store={store} locale="en" reducedMotion />,
    );
    expect(html).toContain('I build games');
    expect(html).toMatch(/stage-card[^>]*data-visible="false"/);
  });
});