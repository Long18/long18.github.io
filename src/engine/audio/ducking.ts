/**
 * Ducking controller: reduces background bed volume when foreground cues (one-shots, voice, gate) play.
 * Pure TS, no Three/React/DOM.
 */

import type { AudioGraph } from './audio-graph';

/** Configuration for the ducking behavior. */
export type DuckingConfig = {
  /** Duck depth in dB (negative value, e.g., -12 for 12dB reduction). */
  duckDepthDb: number;
  /** Attack time in seconds (how fast to duck). */
  attackTime: number;
  /** Release time in seconds (how fast to recover). */
  releaseTime: number;
  /** Minimum gain floor (0..1) to prevent total silence. */
  minGain: number;
};

/** Default ducking configuration: -12dB, 50ms attack, 200ms release. */
export const DEFAULT_DUCKING_CONFIG: DuckingConfig = {
  duckDepthDb: -12,
  attackTime: 0.05, // 50ms
  releaseTime: 0.2, // 200ms
  minGain: 0.05, // -26dB floor
};

/** Internal state for the ducking controller. */
type DuckingState = {
  config: DuckingConfig;
  graph: AudioGraph;
  /** Gain node inserted between bed layers and the graph's direct/muffle inputs. */
  bedGain: GainNode | null;
  /** Current target gain (linear, 0..1). */
  targetGain: number;
  /** Whether a foreground cue is currently active. */
  isDucking: boolean;
  /** Number of active foreground cues (for reference counting). */
  activeCueCount: number;
};

/** Convert dB to linear gain. */
function dbToGain(db: number): number {
  return Math.pow(10, db / 20);
}

/** Create the ducking controller. */
export function createDucking(graph: AudioGraph, config: Partial<DuckingConfig> = {}) {
  const fullConfig: DuckingConfig = { ...DEFAULT_DUCKING_CONFIG, ...config };
  const duckGainLinear = dbToGain(fullConfig.duckDepthDb);
  const floorGain = Math.max(fullConfig.minGain, duckGainLinear);

  const state: DuckingState = {
    config: fullConfig,
    graph,
    bedGain: null,
    targetGain: 1,
    isDucking: false,
    activeCueCount: 0,
  };

  /** Ensure the bed gain node exists and is connected. */
  const ensureBedGain = (): GainNode | null => {
    if (!state.graph.context) return null;
    if (state.bedGain) return state.bedGain;

    const ctx = state.graph.context;
    const gain = ctx.createGain();
    gain.gain.value = 1;

    // Connect bedGain to both direct and muffle inputs
    // The bed layers (ambient/tone/texture) connect to bedGain instead of graph.direct/graph.muffle.input
    gain.connect(state.graph.direct!);
    gain.connect(state.graph.muffle.input!);

    state.bedGain = gain;
    return gain;
  };

  /** Get the bed gain node for connecting bed layers. Returns null if graph not ready. */
  const getBedGain = (): GainNode | null => {
    return ensureBedGain();
  };

  /** Compute current floor gain from config. */
  const computeFloorGain = (): number => {
    const duckGainLinear = dbToGain(state.config.duckDepthDb);
    return Math.max(state.config.minGain, duckGainLinear);
  };

  /** Start ducking (foreground cue began). */
  const startDuck = (): void => {
    if (!state.graph.context) return;
    ensureBedGain(); // Auto-create bedGain if needed
    if (!state.bedGain) return;
    state.activeCueCount++;
    if (state.isDucking) return;
    state.isDucking = true;
    state.targetGain = computeFloorGain();

    const now = state.graph.context.currentTime;
    state.bedGain.gain.setTargetAtTime(state.targetGain, now, state.config.attackTime);
  };

  /** Stop ducking (foreground cue ended). */
  const stopDuck = (): void => {
    if (!state.graph.context || !state.bedGain) return;
    state.activeCueCount = Math.max(0, state.activeCueCount - 1);
    if (state.activeCueCount > 0) return; // Still have active cues
    state.isDucking = false;
    state.targetGain = 1;

    const now = state.graph.context.currentTime;
    state.bedGain.gain.setTargetAtTime(state.targetGain, now, state.config.releaseTime);
  };

  /** Schedule a one-shot duck for a known duration (e.g., for one-shots with known length). */
  const duckForDuration = (durationSeconds: number): void => {
    startDuck();
    if (!state.graph.context) return;

    // Schedule the release using setTimeout (works with fake timers in tests)
    setTimeout(() => {
      stopDuck();
    }, durationSeconds * 1000);
  };

  /** Update config at runtime. */
  const setConfig = (partial: Partial<DuckingConfig>): void => {
    Object.assign(state.config, partial);
    if (partial.duckDepthDb !== undefined) {
      const duckGainLinear = dbToGain(state.config.duckDepthDb);
      const newFloor = Math.max(state.config.minGain, duckGainLinear);
      if (state.isDucking) {
        state.targetGain = newFloor;
        if (state.graph.context && state.bedGain) {
          state.bedGain.gain.setTargetAtTime(state.targetGain, state.graph.context.currentTime, state.config.attackTime);
        }
      }
    }
  };

  /** Release all resources. */
  const stop = (): void => {
    if (state.bedGain) {
      state.bedGain.disconnect();
      state.bedGain = null;
    }
    state.activeCueCount = 0;
    state.isDucking = false;
    state.targetGain = 1;
  };

  return {
    /** Get the gain node that bed layers should connect to (instead of graph.direct/graph.muffle.input). */
    getBedGain,
    /** Call when a foreground cue starts (one-shot, gate drawing, voice). */
    startDuck,
    /** Call when a foreground cue ends. */
    stopDuck,
    /** Convenience: duck for a known duration then auto-release. */
    duckForDuration,
    /** Update ducking configuration. */
    setConfig,
    /** Get current ducking state. */
    get isDucking() {
      return state.isDucking;
    },
    /** Get current target gain (linear). */
    get targetGain() {
      return state.targetGain;
    },
    /** Release all resources. */
    stop,
  };
}

export type DuckingController = ReturnType<typeof createDucking>;
