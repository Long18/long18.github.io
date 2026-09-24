import { toneShot } from './one-shot-synth';
import type { OneShotVoice } from './voice-types';

const COIN_GAP_MS = 70;
let lastCoinAt = -Infinity;

export const playCoin: OneShotVoice = (ctx, bus, at) => {
  const ms = at * 1000;
  if (ms - lastCoinAt < COIN_GAP_MS) return;
  lastCoinAt = ms;
  toneShot(ctx, bus, at, 'sine', 880, 1480, 0.3, 0.004, 0.09);
};

/** Test hook to reset rate limit state. */
export const resetCoinRateLimit = () => {
  lastCoinAt = -Infinity;
};