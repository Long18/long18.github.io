import { getNoiseBuffer } from './noise-cache';
import { burstShot, toneShot } from './one-shot-synth';
import type { OneShotVoice } from './voice-types';

export const playTunnel: OneShotVoice = (ctx, bus, at) => {
  const noise = getNoiseBuffer(ctx);
  burstShot(ctx, bus, at, noise, { f0: 180, f1: 2800, q: 1.2, peak: 1, attack: 0.8, decay: 0.45 });
  toneShot(ctx, bus, at, 'sine', 55, 220, 0.6, 0.8, 0.45);
};