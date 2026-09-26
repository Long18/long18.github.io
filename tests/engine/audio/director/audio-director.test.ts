import { describe, expect, it, vi } from 'vitest';

import { createAudioDirector, type AudioVoices } from '../../../../src/engine/audio/audio-director';
import type { AudioGraph } from '../../../../src/engine/audio/audio-graph';
import { BED_FADE_IN_S, BED_FADE_OUT_S } from '../../../../src/engine/audio/stage-beds';
import type { EngineSnapshot } from '../../../../src/engine/core/engine/snapshot';
import type { BedVoice, HoldSweepVoice, OneShotVoice } from '../../../../src/engine/audio/voices/voice-types';

const bed = (): BedVoice => ({
  start: vi.fn(),
  setLevel: vi.fn(),
  stop: vi.fn(),
});

const shot = (): OneShotVoice => vi.fn();

const snapshot = (partial: Partial<EngineSnapshot>): EngineSnapshot => ({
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

const fakeGraph = (unlocked: boolean): AudioGraph => {
  const ctx = unlocked ? ({ currentTime: 0 } as AudioContext) : null;
  return {
    unlock: () => {},
    context: ctx,
    muffleBus: unlocked ? ({} as GainNode) : null,
    cleanBus: null,
    setMuted: vi.fn(),
    setMuffle: vi.fn(),
    suspend: async () => {},
    resume: async () => {},
    dispose: () => {},
  };
};

const fakeVoices = (): AudioVoices => ({
  beds: {
    gate: bed(),
    s1: bed(),
    s23: bed(),
    s45: bed(),
    s5: bed(),
  },
  holdSweep: { start: vi.fn(), stop: vi.fn() } as HoldSweepVoice,
  playTick: shot(),
  playGlass: shot(),
  playTunnel: shot(),
  playCoin: shot(),
});

describe('audio director', () => {
  it('switches beds on stage change with fade times', () => {
    const voices = fakeVoices();
    const director = createAudioDirector({
      graph: fakeGraph(true),
      createVoices: () => voices,
    });
    director.frame(snapshot({ stageId: 'press-start', phase: 'gate' }), 0);
    director.frame(snapshot({ stageId: 'player' }), 0);
    expect(voices.beds.s1.setLevel).toHaveBeenCalledWith(1, BED_FADE_IN_S);
    expect(voices.beds.gate.setLevel).toHaveBeenCalledWith(0, BED_FADE_OUT_S);
    director.dispose();
  });

  it('plays tick only on first entry', () => {
    const voices = fakeVoices();
    const director = createAudioDirector({
      graph: fakeGraph(true),
      createVoices: () => voices,
    });
    director.frame(snapshot({ stageId: 'player' }), 0);
    director.frame(snapshot({ stageId: 'shipped' }), 0);
    director.frame(snapshot({ stageId: 'player' }), 0);
    expect(voices.playTick).toHaveBeenCalledTimes(2);
    director.dispose();
  });

  it('drops shots before unlock', () => {
    const voices = fakeVoices();
    const director = createAudioDirector({
      graph: fakeGraph(false),
      createVoices: () => voices,
    });
    director.frame(
      snapshot({ handover: { cover: 'shatter', t: 0.01, swapped: false } }),
      0,
    );
    expect(voices.playGlass).not.toHaveBeenCalled();
    director.dispose();
  });

  it('respects mute via graph', () => {
    const graph = fakeGraph(true);
    const director = createAudioDirector({
      graph,
      createVoices: () => fakeVoices(),
    });
    director.frame(snapshot({ soundOn: true }), 0);
    director.frame(snapshot({ soundOn: false }), 0);
    expect(graph.setMuted).toHaveBeenCalledWith(true);
    director.frame(snapshot({ soundOn: true }), 0);
    expect(graph.setMuted).toHaveBeenCalledWith(false);
    director.dispose();
  });

  it('survives a completed hold while audio is still locked', () => {
    const director = createAudioDirector({ graph: fakeGraph(false), createVoices: () => fakeVoices() });
    const gate = (holding: boolean, holdProgress: number) =>
      ({ shown: true, holding, holdProgress, cover: 'paper' }) as unknown as EngineSnapshot['gate'];
    director.frame(snapshot({ stageId: 'press-start', phase: 'gate', gate: gate(false, 0) }), 0);
    director.frame(snapshot({ stageId: 'press-start', phase: 'gate', gate: gate(true, 0.2) }), 0);
    expect(() =>
      director.frame(snapshot({ stageId: 'press-start', phase: 'gate', gate: gate(true, 1) }), 0),
    ).not.toThrow();
  });
});
