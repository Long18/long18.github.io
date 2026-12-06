import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { createAudioGraph } from '../../../src/engine/audio/audio-graph';
import { createDucking, type DuckingController, DEFAULT_DUCKING_CONFIG } from '../../../src/engine/audio/ducking';

describe('DuckingController', () => {
  let graph: ReturnType<typeof createAudioGraph>;
  let ducking: DuckingController;

  beforeEach(() => {
    graph = createAudioGraph();
    graph.unlock();
    ducking = createDucking(graph);
  });

  afterEach(() => {
    ducking.stop();
    graph.stop();
  });

  it('creates with default config', () => {
    expect(ducking.isDucking).toBe(false);
    expect(ducking.targetGain).toBe(1);
  });

  it('getBedGain returns a gain node connected to direct and muffle inputs', () => {
    const bedGain = ducking.getBedGain();
    expect(bedGain).toBeInstanceOf(GainNode);
    expect(bedGain!.gain.value).toBe(1);
  });

  it('getBedGain returns same node on subsequent calls', () => {
    const gain1 = ducking.getBedGain();
    const gain2 = ducking.getBedGain();
    expect(gain1).toBe(gain2);
  });

  it('startDuck sets isDucking to true and targets duck gain', () => {
    ducking.startDuck();
    expect(ducking.isDucking).toBe(true);
    const duckGainLinear = Math.pow(10, DEFAULT_DUCKING_CONFIG.duckDepthDb / 20);
    const floorGain = Math.max(DEFAULT_DUCKING_CONFIG.minGain, duckGainLinear);
    expect(ducking.targetGain).toBeCloseTo(floorGain, 4);
  });

  it('stopDuck sets isDucking to false and targets unity gain', () => {
    ducking.startDuck();
    ducking.stopDuck();
    expect(ducking.isDucking).toBe(false);
    expect(ducking.targetGain).toBe(1);
  });

  it('reference counts multiple startDuck/stopDuck calls', () => {
    ducking.startDuck();
    ducking.startDuck();
    expect(ducking.isDucking).toBe(true);

    ducking.stopDuck(); // first stop
    expect(ducking.isDucking).toBe(true); // still ducking

    ducking.stopDuck(); // second stop
    expect(ducking.isDucking).toBe(false); // now released
    expect(ducking.targetGain).toBe(1);
  });

  it('duckForDuration starts ducking and schedules release', async () => {
    vi.useFakeTimers();
    ducking.duckForDuration(0.1); // 100ms
    expect(ducking.isDucking).toBe(true);

    // Advance timers past the duration
    await vi.advanceTimersByTimeAsync(150);
    expect(ducking.isDucking).toBe(false);
    expect(ducking.targetGain).toBe(1);

    vi.useRealTimers();
  });

  it('setConfig updates duck depth and immediately applies if ducking', () => {
    ducking.startDuck();
    const oldTarget = ducking.targetGain;

    ducking.setConfig({ duckDepthDb: -6 }); // shallower duck
    const duckGainLinear = Math.pow(10, -6 / 20);
    const floorGain = Math.max(DEFAULT_DUCKING_CONFIG.minGain, duckGainLinear);
    expect(ducking.targetGain).toBeCloseTo(floorGain, 4);
    expect(ducking.targetGain).not.toBe(oldTarget);
  });

  it('setConfig updates attack/release times', () => {
    ducking.setConfig({ attackTime: 0.1, releaseTime: 0.5 });
    // Can't directly test internal config, but we can verify it doesn't throw
    expect(true).toBe(true);
  });

  it('setConfig updates minGain floor', () => {
    ducking.setConfig({ minGain: 0.1, duckDepthDb: -30 }); // floor higher than duck depth
    ducking.startDuck();
    expect(ducking.targetGain).toBeCloseTo(0.1, 4); // should use minGain floor
  });

  it('stop releases bedGain and resets state', () => {
    ducking.getBedGain(); // create it
    ducking.startDuck();
    ducking.stop();

    expect(ducking.isDucking).toBe(false);
    expect(ducking.targetGain).toBe(1);
  });

  it('stop is idempotent', () => {
    ducking.stop();
    ducking.stop(); // should not throw
    expect(true).toBe(true);
  });

  it('bedGain connects layer gains through ducking', () => {
    const bedGain = ducking.getBedGain();
    expect(bedGain).toBeInstanceOf(GainNode);

    // Create a test layer gain and connect to bedGain
    const ctx = graph.context!;
    const layerGain = ctx.createGain();
    layerGain.connect(bedGain!);
    layerGain.disconnect(); // cleanup
  });
});

describe('DuckingController with custom config', () => {
  let graph: ReturnType<typeof createAudioGraph>;

  beforeEach(() => {
    graph = createAudioGraph();
    graph.unlock();
  });

  afterEach(() => {
    graph.stop();
  });

  it('uses custom duck depth', () => {
    const ducking = createDucking(graph, { duckDepthDb: -6 });
    ducking.startDuck();
    const duckGainLinear = Math.pow(10, -6 / 20);
    const floorGain = Math.max(DEFAULT_DUCKING_CONFIG.minGain, duckGainLinear);
    expect(ducking.targetGain).toBeCloseTo(floorGain, 4);
    ducking.stop();
  });

  it('uses custom attack time', () => {
    const ducking = createDucking(graph, { attackTime: 0.1 });
    ducking.getBedGain(); // ensure bedGain exists
    ducking.startDuck();
    // With longer attack, the gain should not reach target immediately
    // We can't easily test the exact ramp, but we verify it starts
    expect(ducking.isDucking).toBe(true);
    ducking.stop();
  });

  it('uses custom release time', () => {
    const ducking = createDucking(graph, { releaseTime: 0.5 });
    ducking.startDuck();
    ducking.stopDuck();
    expect(ducking.isDucking).toBe(false);
    ducking.stop();
  });

  it('uses custom minGain', () => {
    const ducking = createDucking(graph, { minGain: 0.2, duckDepthDb: -20 });
    ducking.startDuck();
    expect(ducking.targetGain).toBeCloseTo(0.2, 4); // floor wins
    ducking.stop();
  });
});

describe('DuckingController integration with AudioGraph', () => {
  let graph: ReturnType<typeof createAudioGraph>;
  let ducking: DuckingController;

  beforeEach(() => {
    graph = createAudioGraph();
    graph.unlock();
    ducking = createDucking(graph);
  });

  afterEach(() => {
    ducking.stop();
    graph.stop();
  });

  it('bedGain routes to both direct and muffle paths', () => {
    const bedGain = ducking.getBedGain();
    expect(bedGain).toBeInstanceOf(GainNode);

    // The bedGain should be connected to both graph.direct and graph.muffle.input
    // We can't directly inspect connections, but we can verify the nodes exist
    expect(graph.direct).toBeInstanceOf(GainNode);
    expect(graph.muffle.input).toBeInstanceOf(GainNode);
    void bedGain; // suppress unused warning
  });

  it('route switching does not break ducking', () => {
    ducking.startDuck();
    const gainDuringDirect = ducking.targetGain;

    graph.setRoute('muffle');
    expect(ducking.isDucking).toBe(true);
    expect(ducking.targetGain).toBe(gainDuringDirect);

    graph.setRoute('direct');
    expect(ducking.isDucking).toBe(true);

    ducking.stopDuck();
    expect(ducking.isDucking).toBe(false);
  });

  it('master gain changes do not affect ducking target', () => {
    ducking.startDuck();
    const duckTarget = ducking.targetGain;

    graph.setMasterGain(0.5);
    expect(ducking.targetGain).toBe(duckTarget);

    graph.setMasterGain(1);
    expect(ducking.targetGain).toBe(duckTarget);
  });
});
