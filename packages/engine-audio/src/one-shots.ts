/**
 * One-shot pool for UI sounds.
 * Pre-loads audio buffers into memory; plays from pool on intent — no allocation per frame.
 * Uses AudioGraph from M5-1 for routing through direct/muffle bus.
 * Triggers ducking to reduce bed volume during foreground cue playback.
 */

import { createAudioGraph, type AudioGraph } from '@long18/engine-audio/audio-graph';
import type { DuckingController } from '@long18/engine-audio/ducking';
import { UI_SOUNDS, UI_SOUND_VOLUMES, UI_SOUND_RATES, type UISoundKey } from '@long18/engine-audio/sounds';
import { zeroUrl } from '../world/zero/zero-assets';

/** Pre-decoded audio buffer for a single UI sound. */
interface OneShotBuffer {
  /** Decoded AudioBuffer, ready to play. */
  buffer: AudioBuffer;
  /** Default volume (0..1). */
  volume: number;
  /** Default playback rate. */
  rate: number;
  /** Duration in seconds. */
  duration: number;
}

/** Pool of pre-loaded one-shot buffers. */
export type OneShotPool = {
  /** Initialise AudioContext and decode all buffers. Call on first user gesture. */
  unlock: () => Promise<void>;
  /** Play a one-shot by key. Returns false if not yet unlocked. */
  play: (key: UISoundKey, options?: { volume?: number; rate?: number; route?: 'direct' | 'muffle' }) => boolean;
  /** Play a one-shot using the current graph route (respects muffle state). */
  playAuto: (key: UISoundKey, options?: { volume?: number; rate?: number }) => boolean;
  /** Release all audio resources. */
  stop: () => void;
  /** Whether the pool has been unlocked and buffers are ready. */
  readonly ready: boolean;
};

/** Create the one-shot pool. Buffers are loaded on first unlock(). */
export function createOneShotPool(ducking?: DuckingController): OneShotPool {
  let graph: AudioGraph | null = null;
  const buffers = new Map<UISoundKey, OneShotBuffer>();
  let ready = false;
  let loading: Promise<void> | null = null;

  /** Load and decode a single sound file. */
  const loadBuffer = async (key: UISoundKey): Promise<OneShotBuffer> => {
    if (!graph?.context) throw new Error('AudioGraph not initialised');
    const url = zeroUrl(`audio/${UI_SOUNDS[key]}.mp3`);
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = await graph.context.decodeAudioData(arrayBuffer);
    return {
      buffer: audioBuffer,
      volume: UI_SOUND_VOLUMES[key],
      rate: UI_SOUND_RATES[key],
      duration: audioBuffer.duration,
    };
  };

  /** Load all buffers concurrently. */
  const loadAll = async (): Promise<void> => {
    const keys = Object.keys(UI_SOUNDS) as UISoundKey[];
    const results = await Promise.all(keys.map((k) => loadBuffer(k)));
    for (let i = 0; i < keys.length; i++) {
      buffers.set(keys[i], results[i]);
    }
    ready = true;
  };

  /** Play a buffer through the graph's current route. */
  const playBuffer = (buffer: OneShotBuffer, route: 'direct' | 'muffle', volume: number, rate: number): void => {
    if (!graph?.context) return;
    const source = graph.context.createBufferSource();
    source.buffer = buffer.buffer;
    source.playbackRate.value = rate;

    // Gain for this one-shot's volume
    const gain = graph.context.createGain();
    gain.gain.value = volume;

    // Route through graph
    const dest = route === 'muffle' ? graph.muffle.input : graph.direct;
    if (!dest) return;

    source.connect(gain);
    gain.connect(dest);
    source.start();

    // Trigger ducking for the duration of this one-shot
    const duration = buffer.duration / rate;
    ducking?.duckForDuration(duration);

    // Clean up after playback
    setTimeout(() => {
      source.disconnect();
      gain.disconnect();
    }, (duration + 0.1) * 1000);
  };

  return {
    async unlock() {
      if (ready) return;
      if (loading) return loading;

      graph = createAudioGraph();
      graph.unlock();

      loading = loadAll();
      try {
        await loading;
      } catch (e) {
        loading = null;
        throw e;
      }
    },

    play(key: UISoundKey, options?: { volume?: number; rate?: number; route?: 'direct' | 'muffle' }): boolean {
      if (!ready || !graph) return false;
      const buffer = buffers.get(key);
      if (!buffer) return false;

      const route = options?.route ?? graph.route;
      const volume = options?.volume ?? buffer.volume;
      const rate = options?.rate ?? buffer.rate;

      playBuffer(buffer, route, volume, rate);
      return true;
    },

    playAuto(key: UISoundKey, options?: { volume?: number; rate?: number }): boolean {
      if (!ready || !graph) return false;
      const buffer = buffers.get(key);
      if (!buffer) return false;

      // Use current graph route (respects muffle/soundOn state from AudioDirector)
      const route = graph.route;
      const volume = options?.volume ?? buffer.volume;
      const rate = options?.rate ?? buffer.rate;

      playBuffer(buffer, route, volume, rate);
      return true;
    },

    stop() {
      if (graph) {
        graph.stop();
        graph = null;
      }
      buffers.clear();
      ready = false;
      loading = null;
    },

    get ready() {
      return ready;
    },
  };
}

/** Intent types that can trigger one-shots (subset of EngineIntent). */
export type OneShotIntent =
  | { type: 'gateComplete' }        // Gate circle accepted
  | { type: 'holdComplete' }        // Hold reached 100%
  | { type: 'buttonClick' }         // Generic button/tap
  | { type: 'stageTransition' };    // Stage handover start

/** Map intent types to sound keys. */
const INTENT_SOUND: Record<OneShotIntent['type'], UISoundKey> = {
  gateComplete: 'gateChime',
  holdComplete: 'holdComplete',
  buttonClick: 'buttonClick',
  stageTransition: 'transition',
};

/** Handler that plays one-shots from intents. Attach to engine's dispatch. */
export function createOneShotIntentHandler(pool: OneShotPool) {
  return (intent: OneShotIntent): void => {
    const key = INTENT_SOUND[intent.type];
    if (key) pool.playAuto(key);
  };
}