/** Configuration for the gate drawing sound. */
export type GateAudioConfig = {
  /** Minimum pointer speed (px/s) to produce audible output. */
  minSpeed: number;
  /** Maximum pointer speed (px/s) for full volume/frequency range. */
  maxSpeed: number;
  /** Base frequency (Hz) at minimum speed. */
  baseFrequency: number;
  /** Maximum frequency (Hz) at maximum speed. */
  maxFrequency: number;
  /** Maximum gain (0..1) at maximum speed. */
  maxGain: number;
  /** Smoothing factor for speed (exp decay per second). */
  speedSmoothing: number;
  /** Smoothing factor for gain/frequency changes (exp decay per second). */
  paramSmoothing: number;
};

/** Default configuration matching Zero's drawing sound feel. */
export const DEFAULT_GATE_AUDIO_CONFIG: GateAudioConfig = {
  minSpeed: 100,
  maxSpeed: 2000,
  baseFrequency: 180,
  maxFrequency: 880,
  maxGain: 0.18,
  speedSmoothing: 5,
  paramSmoothing: 8,
};