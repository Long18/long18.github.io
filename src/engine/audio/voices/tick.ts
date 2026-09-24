import { toneShot } from './one-shot-synth';
import type { OneShotVoice } from './voice-types';

export const playTick: OneShotVoice = (ctx, bus, at) => {
  toneShot(ctx, bus, at, 'triangle', 1200, 1800, 0.35, 0.005, 0.12);
};