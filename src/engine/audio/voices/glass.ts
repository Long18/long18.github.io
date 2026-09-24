import { getNoiseBuffer } from './noise-cache';
import { burstShot, toneShot } from './one-shot-synth';
import type { OneShotVoice } from './voice-types';

export const playGlass: OneShotVoice = (ctx, bus, at) => {
  const noise = getNoiseBuffer(ctx);
  burstShot(ctx, bus, at, noise, {
    type: 'highpass',
    f0: 3000,
    f1: 6000,
    peak: 0.85,
    attack: 0.004,
    decay: 0.45,
  });
  for (let i = 0; i < 9; i += 1) {
    toneShot(
      ctx,
      bus,
      at + 0.02 + Math.random() * 0.55,
      'sine',
      2200 + Math.random() * 4200,
      1800 + Math.random() * 2000,
      0.25,
      0.002,
      0.12 + Math.random() * 0.15,
    );
  }
};