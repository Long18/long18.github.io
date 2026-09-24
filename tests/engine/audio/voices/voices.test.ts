import { describe, expect, it } from 'vitest';

import { createGateVoice } from '../../../../src/engine/audio/voices/gate';
import { createS1Voice } from '../../../../src/engine/audio/voices/s1';
import { createS23Voice } from '../../../../src/engine/audio/voices/s23';
import { createS45Voice } from '../../../../src/engine/audio/voices/s45';
import { createS5Voice } from '../../../../src/engine/audio/voices/s5';
import { createDrawingLoopVoice } from '../../../../src/engine/audio/voices/drawing-loop';
import { createHoldSweepVoice, holdSweepRate } from '../../../../src/engine/audio/voices/hold-sweep';
import { getNoiseBuffer } from '../../../../src/engine/audio/voices/noise-cache';
import { getHoldClipBuffer } from '../../../../src/engine/audio/voices/hold-clip-buffer';
import { playCoin, resetCoinRateLimit } from '../../../../src/engine/audio/voices/coin';
import { playClick } from '../../../../src/engine/audio/voices/click';
import { playLoader } from '../../../../src/engine/audio/voices/loader';
import {
  BED_LEVELS,
  BED_GAIN,
  SHOT_GAIN,
  bedPeakGain,
  shotPeakGain,
} from '../../../../src/engine/audio/voices/voice-levels';
import { SOUND_TABLE } from '../../../../src/engine/audio/voices/sound-table';
import {
  FakeAudioContext,
  FakeBufferSourceNode,
  FakeGainNode,
  createVoiceFakeContext,
} from './fake-audio-context';

const ctx = () => createVoiceFakeContext();

const bedFactories = [
  ['gate', createGateVoice],
  ['s1', createS1Voice],
  ['s23', createS23Voice],
  ['s45', createS45Voice],
  ['s5', createS5Voice],
] as const;

describe('bed voices', () => {
  it.each(bedFactories)('%s connects oscillators to the bus and ramps level', (id, factory) => {
    const inner = ctx();
    const bus = inner.createGain();
    const voice = factory(inner as unknown as AudioContext, bus as unknown as AudioNode);
    voice.start(0);
    const peak = bedPeakGain(id, 1);
    voice.setLevel(1, 0.5);
    const busFake = bus as unknown as FakeGainNode;
    const out = inner.nodes.find(
      (n) => n.nodeType === 'gain' && n !== busFake && n.connections.includes(busFake),
    ) as FakeGainNode | undefined;
    expect(out).toBeDefined();
    expect(inner.nodes.some((n) => n.nodeType === 'oscillator')).toBe(true);
    const linear = out?.gain.events.find((e) => e.type === 'linear');
    expect(linear?.end).toBeCloseTo(inner.currentTime + 0.5, 5);
    expect(out?.gain.value).toBeCloseTo(peak, 6);
    voice.stop();
    expect(inner.nodes.some((n) => n.nodeType === 'oscillator' && 'stopped' in n && n.stopped)).toBe(true);
  });
});

describe('sound table', () => {
  it('matches spec levels for beds and effects', () => {
    expect(SOUND_TABLE.gate.level).toBe(BED_LEVELS.gate);
    expect(SOUND_TABLE.loader.level).toBe(0.8);
    expect(SOUND_TABLE['drawing-loop'].level).toBe(0.255);
    expect(SOUND_TABLE['hold-sweep'].kind).toBe('effect');
    expect(SOUND_TABLE.gate.kind).toBe('ambient');
  });
});

describe('noise cache', () => {
  it('reuses one buffer per context', () => {
    const inner = ctx();
    const a = getNoiseBuffer(inner as unknown as AudioContext);
    const b = getNoiseBuffer(inner as unknown as AudioContext);
    expect(a).toBe(b);
    expect((inner as FakeAudioContext).buffers).toHaveLength(1);
  });
});

describe('drawing loop', () => {
  it('maps speed to volume and rate', () => {
    const inner = ctx();
    const bus = inner.createGain();
    const loop = createDrawingLoopVoice(inner as unknown as AudioContext, bus as unknown as AudioNode);
    loop.start(0);
    loop.setSpeed(1000);
    const share = 0.5;
    const src = inner.nodes.find((n) => n.nodeType === 'bufferSource') as FakeBufferSourceNode;
    const busFake = bus as unknown as FakeGainNode;
    const out = inner.nodes.find((n) => n.nodeType === 'gain' && n !== busFake) as FakeGainNode;
    expect(out.gain.value).toBeCloseTo(share * 0.255, 6);
    expect(src.playbackRate.value).toBeCloseTo(0.7 + 0.7 * share, 6);
    loop.setSpeed(4000);
    expect(out.gain.value).toBeCloseTo(0.255, 6);
    expect(src.playbackRate.value).toBeCloseTo(1.4, 6);
  });
});

describe('hold sweep', () => {
  it('uses (clip ÷ hold) × 0.75', () => {
    expect(holdSweepRate(1.5, 2)).toBeCloseTo(1, 6);
    expect(holdSweepRate(3, 2)).toBeCloseTo(0.5, 6);
    const inner = ctx();
    const bus = inner.createGain();
    const hold = createHoldSweepVoice(inner as unknown as AudioContext, bus as unknown as AudioNode);
    hold.start(0, 1.5, 0);
    const src = inner.nodes.find((n) => n.nodeType === 'bufferSource') as FakeBufferSourceNode;
    expect(src.playbackRate.value).toBeCloseTo(1, 6);
    expect(getHoldClipBuffer(inner as unknown as AudioContext)).toBe(
      getHoldClipBuffer(inner as unknown as AudioContext),
    );
    const out = inner.nodes.filter((n) => n.nodeType === 'gain').at(-1) as FakeGainNode;
    expect(out.gain.value).toBeCloseTo(shotPeakGain(0.75), 6);
  });
});

describe('one-shots', () => {
  it('play builds nodes on the bus', () => {
    const inner = ctx();
    const bus = inner.createGain();
    playLoader(inner as unknown as AudioContext, bus as unknown as AudioNode, 1);
    expect(inner.nodes.some((n) => n.nodeType === 'oscillator')).toBe(true);
    const osc = inner.nodes.find((n) => n.nodeType === 'oscillator');
    expect(osc?.connections.length).toBeGreaterThan(0);
  });

  it('rate limits coin to 70 ms', () => {
    const inner = ctx();
    const bus = inner.createGain();
    resetCoinRateLimit();
    playCoin(inner as unknown as AudioContext, bus as unknown as AudioNode, 1);
    const before = inner.nodes.filter((n) => n.nodeType === 'oscillator').length;
    playCoin(inner as unknown as AudioContext, bus as unknown as AudioNode, 1.05);
    expect(inner.nodes.filter((n) => n.nodeType === 'oscillator').length).toBe(before);
    playCoin(inner as unknown as AudioContext, bus as unknown as AudioNode, 1.071);
    expect(inner.nodes.filter((n) => n.nodeType === 'oscillator').length).toBeGreaterThan(before);
  });

  it('click peak matches table × shot gain', () => {
    const inner = ctx();
    const bus = inner.createGain();
    playClick(inner as unknown as AudioContext, bus as unknown as AudioNode, 0);
    const env = inner.nodes.filter((n) => n.nodeType === 'gain')[1] as FakeGainNode;
    expect(env.gain.events.filter((e) => e.type === 'exp').length).toBeGreaterThanOrEqual(2);
    expect(shotPeakGain(SOUND_TABLE.click.level)).toBeCloseTo(0.1, 6);
    expect(SHOT_GAIN).toBe(0.4);
    expect(BED_GAIN).toBe(0.14);
  });
});