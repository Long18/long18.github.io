import { toneShot } from './one-shot-synth';
import type { OneShotVoice } from './voice-types';

export const playClick: OneShotVoice = (ctx, bus, at) => {
  toneShot(ctx, bus, at, 'square', 1800, 1200, 0.25, 0.002, 0.03);
};