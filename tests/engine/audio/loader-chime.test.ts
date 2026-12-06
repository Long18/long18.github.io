import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { createAudioGraph } from '../../../src/engine/audio/audio-graph';
import { createLoaderChime, type LoaderChime } from '../../../src/engine/audio/loader-chime';

describe('LoaderChime', () => {
  let graph: ReturnType<typeof createAudioGraph>;
  let chime: LoaderChime;

  beforeEach(() => {
    graph = createAudioGraph();
    graph.unlock();
    chime = createLoaderChime(graph);
  });

  afterEach(() => {
    chime.stop();
    graph.stop();
  });

  it('creates a chime instance', () => {
    expect(chime).toBeDefined();
    expect(typeof chime.play).toBe('function');
    expect(typeof chime.stop).toBe('function');
  });

  it('play returns a promise that resolves', async () => {
    const promise = chime.play();
    expect(promise).toBeInstanceOf(Promise);
    await expect(promise).resolves.toBeUndefined();
  });

  it('plays only once when called multiple times rapidly', async () => {
    // First play
    const p1 = chime.play();
    // Second play before first completes - should return same promise
    const p2 = chime.play();
    expect(p2).toBe(p1);
    await p1;
  });

  it('allows a new play after the previous one completes', async () => {
    await chime.play();
    const p2 = chime.play();
    await expect(p2).resolves.toBeUndefined();
  });

  it('stop releases resources and allows new chime to be created', () => {
    chime.stop();
    // Should not throw
    const newChime = createLoaderChime(graph);
    newChime.stop();
  });

  it('play after stop works with new chime instance', () => {
    chime.stop();
    const newChime = createLoaderChime(graph);
    return expect(newChime.play()).resolves.toBeUndefined();
  });
});

describe('LoaderChime integration with GateAudio', () => {
  let graph: ReturnType<typeof createAudioGraph>;

  beforeEach(() => {
    graph = createAudioGraph();
    graph.unlock();
  });

  afterEach(() => {
    graph.stop();
  });

  it('GateAudio creates a chime instance internally', async () => {
    const { createGateAudio } = await import('../../../src/engine/audio/gate-audio');
    const gateAudio = createGateAudio(graph);
    // GateAudio should have created a chime internally
    // We can't directly test the private chime, but we can verify sync doesn't throw
    gateAudio.sync({
      phase: 'gate',
      loadProgress: 1,
      stageId: 'press-start',
      stageIndex: 0,
      totalProgress: 0,
      localProgress: 0.5,
      gate: {
        shown: true,
        holdProgress: 0,
        holding: false,
        cover: 'paper',
        strokeAccepted: false,
      },
      handover: null,
      hint: null,
      tier: 'high',
      soundOn: true,
      audioOff: false,
      sceneTone: 'dark',
      scrollVelocity: 0,
    });
    gateAudio.stop();
  });
});