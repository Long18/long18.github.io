import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { STAGES } from '../../../src/content/stages';
import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import { toSegment } from '../../../src/engine/stages/empty-stage';
import { HudStageAnnouncer } from '../../../src/hud/a11y/hud-stage-announcer';
import { announceOnStageChange } from '../../../src/hud/a11y/stage-announce';
import { t } from '../../../src/i18n';
import { createEngineStore } from '../../../src/store/engine-store';

function readyLoading() {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return loading;
}

describe('HudStageAnnouncer', () => {
  it('renders an empty live region on first paint', () => {
    const engine = createEngine({
      segments: STAGES.map((stage) => toSegment(stage)),
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    const html = renderToString(
      <HudStageAnnouncer store={createEngineStore(engine)} locale="en" />,
    );
    expect(html).toContain('aria-live="polite"');
    expect(html).toMatch(/<div[^>]*aria-live="polite"[^>]*><\/div>/);
  });

  it('announces when the stage index changes', () => {
    const title = STAGES[2].title.en;
    const spoken = announceOnStageChange('en', 0, 2, title);
    const expected = t('en', 'hud.stage.announce')
      .replace('{n}', '2')
      .replace('{title}', title);
    expect(spoken).toBe(expected);
    expect(announceOnStageChange('en', null, 0, title)).toBe('');
    expect(announceOnStageChange('en', 2, 2, title)).toBe('');
  });

  it('numbers stages like the ruler, skipping gates', () => {
    const stack = STAGES.findIndex((s) => s.id === 'stack');
    const level = STAGES.slice(0, stack + 1).filter((s) => s.kind === 'stage').length;
    expect(announceOnStageChange('en', 0, stack, 'Stack')).toBe(
      t('en', 'hud.stage.announce').replace('{n}', String(level)).replace('{title}', 'Stack'),
    );
    expect(announceOnStageChange('en', 1, 0, STAGES[0].title.en)).toBe(STAGES[0].title.en);
  });
});