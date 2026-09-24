import { shotPeakGain } from './voice-levels';

const shotGain = (
  ctx: AudioContext,
  bus: AudioNode,
  at: number,
  peak: number,
  attack: number,
  decay: number,
): GainNode => {
  const g = ctx.createGain();
  const p = Math.max(peak, 0.0002);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(p, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
  g.connect(bus);
  return g;
};

export const toneShot = (
  ctx: AudioContext,
  bus: AudioNode,
  at: number,
  type: OscillatorType,
  f0: number,
  f1: number,
  level: number,
  attack: number,
  decay: number,
) => {
  const peak = shotPeakGain(level);
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, at);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, at + attack + decay);
  const env = shotGain(ctx, bus, at, peak, attack, decay);
  o.connect(env);
  o.start(at);
  o.stop(at + attack + decay + 0.05);
};

export type BurstOpts = {
  type?: BiquadFilterType;
  f0: number;
  f1: number;
  q?: number;
  peak: number;
  attack: number;
  decay: number;
};

export const burstShot = (
  ctx: AudioContext,
  bus: AudioNode,
  at: number,
  noise: AudioBuffer,
  opts: BurstOpts,
) => {
  const { type = 'bandpass', f0, f1, q = 1, peak: level, attack, decay } = opts;
  const peak = shotPeakGain(level);
  const n = ctx.createBufferSource();
  n.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(f0, at);
  f.Q.value = q;
  if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, at + attack + decay);
  const env = shotGain(ctx, bus, at, peak, attack, decay);
  n.connect(f);
  f.connect(env);
  n.start(at, Math.random() * 1.5);
  n.stop(at + attack + decay + 0.05);
};