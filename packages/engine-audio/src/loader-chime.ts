/** Accept chime for the circle-stroke gate. Pure TS, no Three/React/DOM. */

import type { AudioGraph } from '@long18/engine-audio/audio-graph';

export type LoaderChime = {
  /** Play the accept chime once. Returns a promise that resolves when the chime finishes. */
  play: () => Promise<void>;
  /** Release audio resources. */
  stop: () => void;
};

/** Create the loader chime. Requires an unlocked AudioGraph. */
export function createLoaderChime(graph: AudioGraph): LoaderChime {
  let context: AudioContext | null = null;
  let gain: GainNode | null = null;
  let pending: Promise<void> | null = null;

  const build = (): AudioContext => {
    if (!graph.context) throw new Error('AudioGraph not unlocked');
    context = graph.context;
    gain = context.createGain();
    gain.gain.value = 0.35; // chime volume
    gain.connect(graph.direct!); // route through direct path
    return context;
  };

  /** Synthesize a short bell-like chime: two sine tones with exponential decay. */
  const synthesizeChime = (ctx: AudioContext): AudioBufferSourceNode => {
    const sampleRate = ctx.sampleRate;
    const duration = 0.6; // seconds
    const length = Math.ceil(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Two frequencies for a pleasant chime: ~880Hz (A5) and ~1318Hz (E6)
    const f1 = 880;
    const f2 = 1318.5;

    for (let i = 0; i < length; i += 1) {
      const t = i / sampleRate;
      // Exponential decay envelope
      const env = Math.exp(-t * 5);
      // Two harmonics with slight detune for richness
      data[i] = env * (Math.sin(2 * Math.PI * f1 * t) + 0.5 * Math.sin(2 * Math.PI * f2 * t)) * 0.3;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(gain!);
    return source;
  };

  return {
    play() {
      if (pending) return pending; // prevent overlapping plays
      const ctx = context ?? build();
      const source = synthesizeChime(ctx);

      pending = new Promise<void>((resolve) => {
        source.onended = () => {
          source.disconnect();
          pending = null;
          resolve();
        };
        source.start();
      });

      return pending;
    },
    stop() {
      if (gain) {
        gain.disconnect();
        gain = null;
      }
      context = null;
      pending = null;
    },
  };
}