import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { createAudioGraph } from '../../src/engine/audio/audio-graph';
import { createAudioDirector } from '../../src/engine/audio/audio-director';
import type { ExperienceSnapshot } from '../../src/engine/core/snapshot';

describe('AudioGraph', () => {
  let graph: ReturnType<typeof createAudioGraph>;

  beforeEach(() => {
    graph = createAudioGraph();
  });

  afterEach(() => {
    graph.stop();
  });

  it('creates AudioContext on unlock', () => {
    expect(graph.context).toBeNull();
    graph.unlock();
    expect(graph.context).toBeInstanceOf(AudioContext);
    expect(graph.context!.state).toBe('running');
  });

  it('builds master gain connected to destination', () => {
    graph.unlock();
    expect(graph.master).toBeInstanceOf(GainNode);
    // master should be connected to destination (we can't directly test connections, but we can verify nodes exist)
  });

  it('builds direct path: source → direct → master → destination', () => {
    graph.unlock();
    expect(graph.direct).toBeInstanceOf(GainNode);
    expect(graph.direct!.gain.value).toBe(1);
  });

  it('builds muffle bus: input → lowpass filter → output → master', () => {
    graph.unlock();
    expect(graph.muffle.input).toBeInstanceOf(GainNode);
    expect(graph.muffle.filter).toBeInstanceOf(BiquadFilterNode);
    expect(graph.muffle.filter!.type).toBe('lowpass');
    expect(graph.muffle.output).toBeInstanceOf(GainNode);
  });

  it('defaults to direct route', () => {
    graph.unlock();
    expect(graph.route).toBe('direct');
  });

  it('switches to muffle route', () => {
    graph.unlock();
    graph.setRoute('muffle');
    expect(graph.route).toBe('muffle');
  });

  it('switches back to direct route', () => {
    graph.unlock();
    graph.setRoute('muffle');
    graph.setRoute('direct');
    expect(graph.route).toBe('direct');
  });

  it('setRoute is idempotent', () => {
    graph.unlock();
    graph.setRoute('muffle');
    graph.setRoute('muffle'); // second call should not throw
    expect(graph.route).toBe('muffle');
  });

  it('setMasterGain clamps to 0..1', () => {
    graph.unlock();
    graph.setMasterGain(-0.5);
    expect(graph.master!.gain.value).toBeCloseTo(0, 2);
    graph.setMasterGain(1.5);
    expect(graph.master!.gain.value).toBeCloseTo(1, 2);
  });

  it('setMuffleFrequency clamps to audible range', () => {
    graph.unlock();
    graph.setMuffleFrequency(10); // below 20 Hz
    expect(graph.muffle.filter!.frequency.value).toBeCloseTo(20, 0);
    graph.setMuffleFrequency(30000); // above 20 kHz
    expect(graph.muffle.filter!.frequency.value).toBeCloseTo(20000, 0);
  });

  it('setMuffleQ clamps to reasonable range', () => {
    graph.unlock();
    graph.setMuffleQ(0); // below 0.1
    expect(graph.muffle.filter!.Q.value).toBeCloseTo(0.1, 1);
    graph.setMuffleQ(50); // above 20
    expect(graph.muffle.filter!.Q.value).toBeCloseTo(20, 1);
  });

  it('stop releases all resources', () => {
    graph.unlock();
    const ctx = graph.context;
    graph.stop();
    expect(graph.context).toBeNull();
    expect(graph.master).toBeNull();
    expect(graph.direct).toBeNull();
    expect(graph.muffle.input).toBeNull();
    expect(graph.muffle.filter).toBeNull();
    expect(graph.muffle.output).toBeNull();
    expect(ctx!.state).toBe('closed');
  });

  it('stop is idempotent', () => {
    graph.unlock();
    graph.stop();
    graph.stop(); // second call should not throw
    expect(graph.context).toBeNull();
  });
});

describe('AudioDirector', () => {
  let director: ReturnType<typeof createAudioDirector>;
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
    director = createAudioDirector();
  });

  afterEach(() => {
    director.stop();
  });

  it('exposes the underlying graph', () => {
    expect(director.graph).toBeDefined();
    expect(typeof director.graph.unlock).toBe('function');
    expect(typeof director.graph.setRoute).toBe('function');
  });

  it('unlock initialises the graph', () => {
    director.unlock();
    expect(director.graph.context).toBeInstanceOf(AudioContext);
  });

  it('sync with soundOn=true and phase=running → direct route', () => {
    director.unlock();
    director.sync({ ...baseSnapshot, soundOn: true, phase: 'running' });
    expect(director.graph.route).toBe('direct');
  });

  it('sync with soundOn=false → muffle route', () => {
    director.unlock();
    director.sync({ ...baseSnapshot, soundOn: false, phase: 'running' });
    expect(director.graph.route).toBe('muffle');
  });

  it('sync with phase=loading → muffle route', () => {
    director.unlock();
    director.sync({ ...baseSnapshot, soundOn: true, phase: 'loading' });
    expect(director.graph.route).toBe('muffle');
  });

  it('sync with phase=gate → muffle route', () => {
    director.unlock();
    director.sync({ ...baseSnapshot, soundOn: true, phase: 'gate' });
    expect(director.graph.route).toBe('muffle');
  });

  it('sync with phase=jumping → muffle route', () => {
    director.unlock();
    director.sync({ ...baseSnapshot, soundOn: true, phase: 'jumping' });
    expect(director.graph.route).toBe('muffle');
  });

  it('master gain follows soundOn', () => {
    director.unlock();
    director.sync({ ...baseSnapshot, soundOn: true });
    expect(director.graph.master!.gain.value).toBeCloseTo(1, 1);
    director.sync({ ...baseSnapshot, soundOn: false });
    expect(director.graph.master!.gain.value).toBeCloseTo(0, 1);
  });

  it('stop releases resources', () => {
    director.unlock();
    director.stop();
    expect(director.graph.context).toBeNull();
  });
});
