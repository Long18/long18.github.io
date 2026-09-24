import { toneShot } from './one-shot-synth';
import type { OneShotVoice } from './voice-types';

export const playLoader: OneShotVoice = (ctx, bus, at) => {
  toneShot(ctx, bus, at, 'sine', 660, 990, 0.8, 0.01, 0.45);
  toneShot(ctx, bus, at + 0.09, 'triangle', 990, 1480, 0.5, 0.01, 0.5);
};