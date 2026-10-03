import { describe, expect, it } from 'vitest';

import { STAGES } from '../../src/content/stages';
import { createEngine } from '../../src/engine/core/engine/engine';
import { createLoadingState } from '../../src/engine/core/loading/loading-state';
import { toSegment } from '../../src/engine/stages/empty-stage';
import { attachVisitSession } from '../../src/session/attach-visit-session';
import { writeVisitMemory, type SessionStorageLike } from '../../src/session/visit-memory';

function memoryStorage(): SessionStorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

function readyEngine() {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return createEngine({
    segments: STAGES.map(toSegment),
    narrow: false,
    reducedMotion: true,
    loading,
  });
}

describe('attachVisitSession', () => {
  it('jumps to the remembered stage after loading and restores sound', () => {
    const storage = memoryStorage();
    writeVisitMemory(storage, { lastStage: 'player', muted: true });

    const engine = readyEngine();
    const detach = attachVisitSession({
      engine,
      stageIds: STAGES.map((s) => s.id),
      storage,
    });

    for (let i = 0; i < 120; i += 1) engine.step(1 / 60);
    const snap = engine.getSnapshot();
    expect(snap.soundOn).toBe(false);
    expect(snap.stageId).toBe('player');
    detach();
  });

  it('persists stage and mute as the visitor moves', () => {
    const storage = memoryStorage();
    const engine = readyEngine();
    attachVisitSession({
      engine,
      stageIds: STAGES.map((s) => s.id),
      storage,
    });

    for (let i = 0; i < 120; i += 1) engine.step(1 / 60);
    engine.dispatch({ type: 'setSound', on: true });
    engine.dispatch({ type: 'jumpTo', stageId: 'stack' });
    for (let i = 0; i < 200; i += 1) engine.step(1 / 60);

    expect(storage.map.get('portfolio.visit')).toBe(
      JSON.stringify({ lastStage: 'stack', muted: false }),
    );
  });
});