import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { createReducedMotionAudio } from '../../../src/engine/audio/reduced-motion';
import type { ExperienceSnapshot } from '../../../src/engine/core/snapshot';

describe('ReducedMotionAudio', () => {
  let audio: ReturnType<typeof createReducedMotionAudio>;
  const baseSnapshot: ExperienceSnapshot = {
    phase: 'running',
    loadProgress: 1,
    stageId: '1',
    stageIndex: 0,
    totalProgress: 0,
    localProgress: 0,
    gate: null,
    handover: null,
    hint: null,
    tier: 'high',
    soundOn: true,
    audioOff: false,
    sceneTone: 'dark',
    scrollVelocity: 0,
  };

  beforeEach(() => {
    audio = createReducedMotionAudio();
  });

  afterEach(() => {
    audio.stop();
  });

  it('exposes the underlying director', () => {
    expect(audio.director).toBeDefined();
    expect(typeof audio.director.sync).toBe('function');
    expect(typeof audio.director.stop).toBe('function');
  });

  it('reports prefersReduced based on matchMedia', () => {
    // The value depends on the test environment's matchMedia mock
    expect(typeof audio.prefersReduced).toBe('boolean');
  });

  it('sync passes through to director with audioOff forced when prefersReduced', () => {
    const directorSync = vi.spyOn(audio.director, 'sync');

    // When prefersReduced is true, audioOff should be forced to true
    if (audio.prefersReduced) {
      audio.sync({ ...baseSnapshot, soundOn: true, audioOff: false });
      expect(directorSync).toHaveBeenCalledWith(
        expect.objectContaining({ audioOff: true, soundOn: true })
      );
    } else {
      // When prefersReduced is false, audioOff should pass through
      audio.sync({ ...baseSnapshot, soundOn: true, audioOff: false });
      expect(directorSync).toHaveBeenCalledWith(
        expect.objectContaining({ audioOff: false, soundOn: true })
      );
      audio.sync({ ...baseSnapshot, soundOn: true, audioOff: true });
      expect(directorSync).toHaveBeenCalledWith(
        expect.objectContaining({ audioOff: true, soundOn: true })
      );
    }
  });

  it('stop releases director resources', () => {
    const directorStop = vi.spyOn(audio.director, 'stop');
    audio.stop();
    expect(directorStop).toHaveBeenCalled();
  });
});

describe('AudioDirector with audioOff', () => {
  let director: ReturnType<typeof import('../../../src/engine/audio/audio-director').createAudioDirector>;
  const baseSnapshot: ExperienceSnapshot = {
    phase: 'running',
    loadProgress: 1,
    stageId: '1',
    stageIndex: 0,
    totalProgress: 0,
    localProgress: 0,
    gate: null,
    handover: null,
    hint: null,
    tier: 'high',
    soundOn: true,
    audioOff: false,
    sceneTone: 'dark',
    scrollVelocity: 0,
  };

  beforeEach(async () => {
    const { createAudioDirector } = await import('../../../src/engine/audio/audio-director');
    director = createAudioDirector();
    director.unlock();
  });

  afterEach(() => {
    director.stop();
  });

  it('sync with soundOn=true, audioOff=false → direct route, gain 1', () => {
    director.sync({ ...baseSnapshot, soundOn: true, audioOff: false });
    expect(director.graph.route).toBe('direct');
    expect(director.graph.master!.gain.value).toBeCloseTo(1, 1);
  });

  it('sync with soundOn=false, audioOff=false → muffle route, gain 0', () => {
    director.sync({ ...baseSnapshot, soundOn: false, audioOff: false });
    expect(director.graph.route).toBe('muffle');
    expect(director.graph.master!.gain.value).toBeCloseTo(0, 1);
  });

  it('sync with soundOn=true, audioOff=true → muffle route, gain 0', () => {
    director.sync({ ...baseSnapshot, soundOn: true, audioOff: true });
    expect(director.graph.route).toBe('muffle');
    expect(director.graph.master!.gain.value).toBeCloseTo(0, 1);
  });

  it('sync with soundOn=false, audioOff=true → muffle route, gain 0', () => {
    director.sync({ ...baseSnapshot, soundOn: false, audioOff: true });
    expect(director.graph.route).toBe('muffle');
    expect(director.graph.master!.gain.value).toBeCloseTo(0, 1);
  });

  it('phase=loading overrides audioEnabled → muffle route', () => {
    director.sync({ ...baseSnapshot, soundOn: true, audioOff: false, phase: 'loading' });
    expect(director.graph.route).toBe('muffle');
  });

  it('phase=gate overrides audioEnabled → muffle route', () => {
    director.sync({ ...baseSnapshot, soundOn: true, audioOff: false, phase: 'gate' });
    expect(director.graph.route).toBe('muffle');
  });

  it('phase=jumping overrides audioEnabled → muffle route', () => {
    director.sync({ ...baseSnapshot, soundOn: true, audioOff: false, phase: 'jumping' });
    expect(director.graph.route).toBe('muffle');
  });
});
