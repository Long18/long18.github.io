/** Stage bed definitions: layered ambient/tone/texture per stage. */

export interface BedLayer {
  /** Oscillator type for this layer. */
  type: OscillatorType;
  /** Base frequency in Hz. */
  frequency: number;
  /** Detune in cents. */
  detune: number;
  /** Gain for this voice (0..1). */
  gain: number;
  /** Optional LFO modulation. */
  lfo?: {
    /** LFO frequency in Hz. */
    rate: number;
    /** LFO depth in cents. */
    depth: number;
    /** LFO target: 'frequency' or 'gain'. */
    target: 'frequency' | 'gain';
  };
}

export interface StageBed {
  /** Stage ID this bed belongs to. */
  stageId: string;
  /** Ambient layer: slow, evolving foundation. */
  ambient: BedLayer[];
  /** Tone layer: harmonic character, defines the stage's musical identity. */
  tone: BedLayer[];
  /** Texture layer: subtle noise/granular feel, adds richness. */
  texture: BedLayer[];
  /** Master gain for this stage's bed (0..1). */
  masterGain: number;
  /** Low-pass filter frequency for muffle bus (Hz). */
  muffleFrequency: number;
}

/** Bed definitions for each stage. Stage 5 reuses stage 4's ambient/tone with its own texture. */
export const STAGE_BEDS: Record<string, StageBed> = {
  '1': {
    stageId: '1',
    // Stage 1 (Port/Arrival): light, airy, welcoming
    ambient: [
      { type: 'sine', frequency: 65.41, detune: -4, gain: 0.15 }, // C2 sub
      { type: 'sine', frequency: 130.81, detune: 2, gain: 0.1 }, // C3
    ],
    tone: [
      { type: 'triangle', frequency: 196, detune: -6, gain: 0.12 }, // G3
      { type: 'triangle', frequency: 246.94, detune: 4, gain: 0.08 }, // B3
      { type: 'sine', frequency: 329.63, detune: 0, gain: 0.06 }, // E4
    ],
    texture: [
      { type: 'sine', frequency: 523.25, detune: -12, gain: 0.02, lfo: { rate: 0.05, depth: 20, target: 'frequency' } }, // C5 slow wobble
      { type: 'triangle', frequency: 783.99, detune: 8, gain: 0.015, lfo: { rate: 0.03, depth: 15, target: 'gain' } }, // G5 shimmer
    ],
    masterGain: 0.015,
    muffleFrequency: 800,
  },
  '2': {
    stageId: '2',
    // Stage 2 (Paper/Work): darker, focused, rhythmic
    ambient: [
      { type: 'sine', frequency: 55, detune: 0, gain: 0.12 }, // A1 deep
      { type: 'sine', frequency: 110, detune: -2, gain: 0.08 }, // A2
    ],
    tone: [
      { type: 'sawtooth', frequency: 146.83, detune: -8, gain: 0.08 }, // D3
      { type: 'triangle', frequency: 220, detune: 6, gain: 0.06 }, // A3
      { type: 'sine', frequency: 293.66, detune: 0, gain: 0.05 }, // D4
      { type: 'triangle', frequency: 440, detune: -4, gain: 0.03 }, // A4
    ],
    texture: [
      { type: 'square', frequency: 880, detune: 12, gain: 0.01, lfo: { rate: 0.15, depth: 30, target: 'gain' } }, // A5 pulsing
      { type: 'sawtooth', frequency: 1760, detune: -6, gain: 0.008, lfo: { rate: 0.08, depth: 25, target: 'frequency' } }, // A6 flutter
    ],
    masterGain: 0.012,
    muffleFrequency: 1000,
  },
  '3': {
    stageId: '3',
    // Stage 3 (Tunnel/Money): dark, intense, driving
    ambient: [
      { type: 'sine', frequency: 41.2, detune: 4, gain: 0.14 }, // E1 very deep
      { type: 'sine', frequency: 82.41, detune: -2, gain: 0.1 }, // E2
    ],
    tone: [
      { type: 'sawtooth', frequency: 123.47, detune: -10, gain: 0.09 }, // B2
      { type: 'triangle', frequency: 164.81, detune: 8, gain: 0.07 }, // E3
      { type: 'sawtooth', frequency: 246.94, detune: -4, gain: 0.05 }, // B3
      { type: 'sine', frequency: 329.63, detune: 2, gain: 0.04 }, // E4
    ],
    texture: [
      { type: 'square', frequency: 493.88, detune: 16, gain: 0.012, lfo: { rate: 0.2, depth: 40, target: 'gain' } }, // B4 rapid pulse
      { type: 'sawtooth', frequency: 987.77, detune: -8, gain: 0.01, lfo: { rate: 0.12, depth: 35, target: 'frequency' } }, // B5 tension
    ],
    masterGain: 0.014,
    muffleFrequency: 1200,
  },
  '4': {
    stageId: '4',
    // Stage 4 (Cut/Transition): light, spacious, ethereal
    ambient: [
      { type: 'sine', frequency: 73.42, detune: -6, gain: 0.13 }, // D2
      { type: 'sine', frequency: 146.83, detune: 3, gain: 0.09 }, // D3
    ],
    tone: [
      { type: 'triangle', frequency: 220, detune: -5, gain: 0.1 }, // A3
      { type: 'sine', frequency: 293.66, detune: 5, gain: 0.07 }, // D4
      { type: 'triangle', frequency: 440, detune: 0, gain: 0.05 }, // A4
      { type: 'sine', frequency: 587.33, detune: -3, gain: 0.04 }, // D5
    ],
    texture: [
      { type: 'sine', frequency: 880, detune: 10, gain: 0.015, lfo: { rate: 0.04, depth: 20, target: 'frequency' } }, // A5 slow drift
      { type: 'triangle', frequency: 1318.51, detune: -10, gain: 0.01, lfo: { rate: 0.02, depth: 15, target: 'gain' } }, // E6 breath
    ],
    masterGain: 0.016,
    muffleFrequency: 900,
  },
  '5': {
    stageId: '5',
    // Stage 5 (Explore/End): light, resolves stage 4, adds its own texture
    ambient: [
      { type: 'sine', frequency: 73.42, detune: -6, gain: 0.13 }, // D2 (same as stage 4)
      { type: 'sine', frequency: 146.83, detune: 3, gain: 0.09 }, // D3 (same as stage 4)
    ],
    tone: [
      { type: 'triangle', frequency: 220, detune: -5, gain: 0.1 }, // A3 (same as stage 4)
      { type: 'sine', frequency: 293.66, detune: 5, gain: 0.07 }, // D4 (same as stage 4)
      { type: 'triangle', frequency: 440, detune: 0, gain: 0.05 }, // A4 (same as stage 4)
      { type: 'sine', frequency: 587.33, detune: -3, gain: 0.04 }, // D5 (same as stage 4)
    ],
    texture: [
      { type: 'sine', frequency: 659.25, detune: 8, gain: 0.018, lfo: { rate: 0.03, depth: 18, target: 'frequency' } }, // E5 resolution
      { type: 'triangle', frequency: 987.77, detune: -5, gain: 0.012, lfo: { rate: 0.025, depth: 12, target: 'gain' } }, // B5 gentle
      { type: 'sine', frequency: 1174.66, detune: 0, gain: 0.008, lfo: { rate: 0.015, depth: 10, target: 'gain' } }, // D6 fade
    ],
    masterGain: 0.014,
    muffleFrequency: 850,
  },
};

/** Get bed definition for a stage, falling back to stage 1. */
export function getStageBed(stageId: string): StageBed {
  return STAGE_BEDS[stageId] ?? STAGE_BEDS['1'];
}

/** All stage IDs that have bed definitions. */
export const BED_STAGE_IDS = Object.keys(STAGE_BEDS) as (keyof typeof STAGE_BEDS)[];
