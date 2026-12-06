/** Gate drawing audio: pointer speed → oscillator frequency/volume on the AudioGraph direct bus. */

import type { AudioGraph } from '@long18/engine-audio/audio-graph';
import { createLoaderChime, type LoaderChime } from '@long18/engine-audio/loader-chime';
import type { DuckingController } from '@long18/engine-audio/ducking';
import type { ExperienceSnapshot } from '@long18/engine-core/snapshot';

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

/** Internal state for the gate audio. */
type GateAudioState = {
  config: GateAudioConfig;
  graph: AudioGraph;
  ducking: DuckingController | null;
  oscillator: OscillatorNode | null;
  gain: GainNode | null;
  chime: LoaderChime;
  lastMove: { x: number; y: number; t: number } | null;
  speed: number;
  armed: boolean;
  down: boolean;
  lastSync: number;
  wasActive: boolean;
};

/** Create the gate audio controller. */
export function createGateAudio(graph: AudioGraph, config: Partial<GateAudioConfig> = {}, ducking?: DuckingController) {
  const fullConfig = { ...DEFAULT_GATE_AUDIO_CONFIG, ...config };
  const state: GateAudioState = {
    config: fullConfig,
    graph,
    ducking: ducking ?? null,
    oscillator: null,
    gain: null,
    chime: createLoaderChime(graph),
    lastMove: null,
    speed: 0,
    armed: false,
    down: false,
    lastSync: performance.now(),
    wasActive: false,
  };

  /** Ensure the audio graph is unlocked and create the oscillator/gain chain. */
  const ensureGraph = () => {
    if (!state.graph.context) return false;
    if (state.oscillator && state.gain) return true;

    const ctx = state.graph.context!;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(state.graph.direct!);

    const oscillator = ctx.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = fullConfig.baseFrequency;
    oscillator.connect(gain);
    oscillator.start();

    state.oscillator = oscillator;
    state.gain = gain;
    return true;
  };

  /** Update oscillator frequency and gain based on current speed. */
  const updateParams = () => {
    if (!state.oscillator || !state.gain || !state.graph.context) return;

    const { minSpeed, maxSpeed, baseFrequency, maxFrequency, maxGain, paramSmoothing } = fullConfig;
    const k = Math.min(Math.max((state.speed - minSpeed) / (maxSpeed - minSpeed), 0), 1);

    const targetFreq = baseFrequency + k * (maxFrequency - baseFrequency);
    const targetGain = k * maxGain;

    const now = state.graph.context.currentTime;
    state.oscillator.frequency.setTargetAtTime(targetFreq, now, 1 / paramSmoothing);
    state.gain.gain.setTargetAtTime(targetGain, now, 1 / paramSmoothing);
  };

  /** Handle pointer down - arm and start tracking. */
  const onDown = () => {
    state.armed = true;
    state.down = true;
    state.lastMove = null;
    state.speed = 0;
    ensureGraph();
  };

  /** Handle pointer up - stop tracking. */
  const onUp = () => {
    state.down = false;
    state.lastMove = null;
  };

  /** Handle pointer move - update speed. */
  const onMove = (e: PointerEvent) => {
    if (!state.armed || !state.down) return;
    const now = performance.now();
    if (state.lastMove) {
      const dt = Math.max(1, now - state.lastMove.t) / 1000;
      const dist = Math.hypot(e.clientX - state.lastMove.x, e.clientY - state.lastMove.y);
      state.speed = state.speed * Math.exp(-fullConfig.speedSmoothing * dt) + (dist / dt) * (1 - Math.exp(-fullConfig.speedSmoothing * dt));
    }
    state.lastMove = { x: e.clientX, y: e.clientY, t: now };
  };

  /** Sync with the experience snapshot (called each frame). */
  const sync = (snapshot: ExperienceSnapshot) => {
    const now = performance.now();
    const dt = Math.min(0.1, (now - state.lastSync) / 1000);
    state.lastSync = now;

    // Decay speed when not moving
    state.speed *= Math.exp(-fullConfig.speedSmoothing * dt);

    // Play accept chime when stroke is accepted
    if (snapshot.gate?.strokeAccepted && snapshot.soundOn && !snapshot.audioOff) {
      void state.chime.play();
    }

    // Only active during gate phase when drawing and audio not off
    const active = state.armed && state.down && snapshot.phase === 'gate' && snapshot.soundOn && !snapshot.audioOff;

    // Handle ducking state changes
    if (active && !state.wasActive) {
      state.ducking?.startDuck();
    } else if (!active && state.wasActive) {
      state.ducking?.stopDuck();
    }
    state.wasActive = active;

    if (active) {
      if (ensureGraph()) {
        updateParams();
      }
    } else if (state.gain && state.graph.context) {
      // Smoothly fade out
      const targetGain = 0;
      const t = state.graph.context.currentTime;
      state.gain.gain.setTargetAtTime(targetGain, t, 1 / fullConfig.paramSmoothing);
    }
  };

  /** Attach pointer listeners. Returns a cleanup function. */
  const attach = () => {
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointermove', onMove);
    };
  };

  /** Stop and release all resources. */
  const stop = () => {
    // Ensure ducking is released
    if (state.wasActive) {
      state.ducking?.stopDuck();
      state.wasActive = false;
    }
    if (state.oscillator) {
      state.oscillator.stop();
      state.oscillator.disconnect();
      state.oscillator = null;
    }
    if (state.gain) {
      state.gain.disconnect();
      state.gain = null;
    }
    state.chime.stop();
    state.armed = false;
    state.down = false;
    state.speed = 0;
    state.lastMove = null;
  };

  return {
    attach,
    sync,
    stop,
  };
}

export type GateAudio = ReturnType<typeof createGateAudio>;
