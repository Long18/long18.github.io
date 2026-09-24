import { getNoiseBuffer } from './noise-cache';
import { burstShot } from './one-shot-synth';
import type { OneShotVoice } from './voice-types';

export const playWhoosh: OneShotVoice = (ctx, bus, at) => {
  burstShot(ctx, bus, at, getNoiseBuffer(ctx), {
    f0: 400,
    f1: 1800,
    q: 0.8,
    peak: 0.6,
    attack: 0.08,
    decay: 0.25,
  });
};