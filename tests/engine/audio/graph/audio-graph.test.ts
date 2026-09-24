import { describe, expect, it } from 'vitest';
import { createAudioGraph } from '../../../../src/engine/audio/audio-graph';
import { muffleCutoffHz, MUFFLE_HALF_HZ, MUFFLE_FULL_HZ, MUFFLE_OPEN_HZ, MUTE_RAMP_IN_S, UNMUTE_RAMP_S } from '../../../../src/engine/audio/audio-config';
import {
  FakeBiquadFilterNode,
  FakeDynamicsCompressorNode,
  FakeGainNode,
  createFakeAudioContext,
} from './fake-audio-context';

const fakeCtx = () => createFakeAudioContext();

describe('createAudioGraph', () => {
  it('creates nothing before unlock', () => {
    const inner = fakeCtx();
    const graph = createAudioGraph({ createContext: () => inner as unknown as AudioContext });
    expect(graph.context).toBeNull();
    expect(graph.muffleBus).toBeNull();
    expect(graph.cleanBus).toBeNull();
    expect(inner.nodes).toHaveLength(0);
  });

  it('unlocks once and wires muffle and clean buses to master', () => {
    const inner = fakeCtx();
    const graph = createAudioGraph({ createContext: () => inner as unknown as AudioContext });
    graph.unlock();
    graph.unlock();
    expect(inner.nodes.filter((n) => n.nodeType === 'gain')).toHaveLength(3);
    expect(inner.nodes.some((n) => n.nodeType === 'biquad')).toBe(true);
    expect(inner.nodes.some((n) => n.nodeType === 'compressor')).toBe(true);
    const master = inner.nodes.find((n) => n.connections.some((c) => c.nodeType === 'compressor')) as FakeGainNode;
    const muffle = graph.muffleBus as unknown as FakeGainNode;
    const filter = inner.nodes.find((n) => n.nodeType === 'biquad') as FakeBiquadFilterNode;
    const clean = graph.cleanBus as unknown as FakeGainNode;
    expect(muffle.connections).toContain(filter);
    expect(filter.connections).toContain(master);
    expect(clean.connections).toContain(master);
    const compressor = inner.nodes.find((n) => n.nodeType === 'compressor') as FakeDynamicsCompressorNode;
    expect(master.connections).toContain(compressor);
    expect(compressor.connections).toContain(inner.destination);
  });

  it('ramps master gain on mute and unmute', () => {
    const inner = fakeCtx();
    const graph = createAudioGraph({ createContext: () => inner as unknown as AudioContext });
    graph.unlock();
    const master = inner.nodes[0] as unknown as FakeGainNode;
    graph.setMuted(true);
    const muteLinear = master.gain.events.find((e) => e.type === 'linear');
    expect(muteLinear?.end).toBe(inner.currentTime + MUTE_RAMP_IN_S);
    graph.setMuted(false);
    const unmuteLinear = master.gain.events.filter((e) => e.type === 'linear').at(-1);
    expect(unmuteLinear?.end).toBeCloseTo(inner.currentTime + UNMUTE_RAMP_S, 5);
  });

  it('sets muffle cutoffs at 0, 0.5, 1 and a midpoint', () => {
    expect(muffleCutoffHz(0)).toBeCloseTo(MUFFLE_OPEN_HZ, 0);
    expect(muffleCutoffHz(0.5)).toBeCloseTo(MUFFLE_HALF_HZ, 0);
    expect(muffleCutoffHz(1)).toBeCloseTo(MUFFLE_FULL_HZ, 0);
    const mid = muffleCutoffHz(0.25);
    expect(mid).toBeGreaterThan(MUFFLE_HALF_HZ);
    expect(mid).toBeLessThan(MUFFLE_OPEN_HZ);

    const inner = fakeCtx();
    const graph = createAudioGraph({ createContext: () => inner as unknown as AudioContext });
    graph.unlock();
    const filter = inner.nodes.find((n) => n.nodeType === 'biquad') as FakeBiquadFilterNode;
    graph.setMuffle(1);
    expect(filter.frequency.value).toBeCloseTo(MUFFLE_FULL_HZ, 0);
    const exp = filter.frequency.events.find((e) => e.type === 'exp');
    expect(exp?.end).toBe(inner.currentTime + 0.25);
  });

  it('suspend, resume, and dispose disconnect', async () => {
    const inner = fakeCtx();
    const graph = createAudioGraph({ createContext: () => inner as unknown as AudioContext });
    graph.unlock();
    await graph.suspend();
    expect(inner.suspendCalls).toHaveLength(1);
    await graph.resume();
    expect(inner.resumeCalls).toHaveLength(1);
    graph.dispose();
    expect(inner.closed).toBe(true);
    expect(graph.context).toBeNull();
    expect(inner.nodes.every((n) => n.disconnected)).toBe(true);
  });
});