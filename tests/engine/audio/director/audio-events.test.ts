import { describe, expect, it } from 'vitest';

import { diffAudioEvents } from '../../../../src/engine/audio/audio-events';
import type { EngineSnapshot } from '../../../../src/engine/core/engine/snapshot';

const base = (partial: Partial<EngineSnapshot>): EngineSnapshot => ({
  phase: 'running',
  loadProgress: 1,
  stageId: 'player',
  stageIndex: 1,
  totalProgress: 0.2,
  localProgress: 0,
  gate: null,
  handover: null,
  hint: null,
  tier: 'high',
  soundOn: true,
  sceneTone: 'light',
  ...partial,
});

describe('diffAudioEvents', () => {
  it('emits stageEntered once per change with first flag', () => {
    const visited = new Set<string>();
    const a = base({ stageId: 'press-start', phase: 'gate' });
    const b = base({ stageId: 'player' });
    const events = diffAudioEvents(a, b, { visitedStages: visited });
    expect(events).toEqual([{ type: 'stageEntered', stageId: 'player', first: true }]);
    visited.add('player');
    const again = diffAudioEvents(b, base({ stageId: 'shipped' }), { visitedStages: visited });
    expect(again[0]).toEqual({ type: 'stageEntered', stageId: 'shipped', first: true });
    visited.add('shipped');
    const back = diffAudioEvents(
      base({ stageId: 'shipped' }),
      base({ stageId: 'shipped' }),
      { visitedStages: visited },
    );
    expect(back).toEqual([]);
  });

  it('emits hold and cover events once', () => {
    const holdStart = diffAudioEvents(
      base({ gate: { shown: true, holdProgress: 0, holding: false, cover: 'paper' } }),
      base({ gate: { shown: true, holdProgress: 0.1, holding: true, cover: 'paper' } }),
    );
    expect(holdStart).toContainEqual({ type: 'holdStart', progress: 0.1 });

    const cancel = diffAudioEvents(
      base({ gate: { shown: true, holdProgress: 0.4, holding: true, cover: 'paper' } }),
      base({ gate: { shown: true, holdProgress: 0.2, holding: false, cover: 'paper' } }),
    );
    expect(cancel).toContainEqual({ type: 'holdCancel' });

    const complete = diffAudioEvents(
      base({ gate: { shown: true, holdProgress: 0.95, holding: true, cover: 'paper' } }),
      base({ gate: { shown: true, holdProgress: 1, holding: false, cover: 'paper' } }),
    );
    expect(complete).toContainEqual({ type: 'holdComplete' });

    const shatter = diffAudioEvents(
      base({ handover: null }),
      base({ handover: { cover: 'shatter', t: 0.02, swapped: false } }),
    );
    expect(shatter).toEqual([{ type: 'shatterBreak' }]);

    const tunnel = diffAudioEvents(
      base({ handover: null }),
      base({ handover: { cover: 'tunnel', t: 0.01, swapped: false } }),
    );
    expect(tunnel).toEqual([{ type: 'tunnelStart' }]);
  });

  it('fires coin when stack chip count rises', () => {
    const coin = diffAudioEvents(
      base({ stageId: 'stack', localProgress: 0.2 }),
      base({ stageId: 'stack', localProgress: 0.3 }),
      { stackChipTotal: 4 },
    );
    expect(coin).toContainEqual({ type: 'coin' });
  });
});