/** Snapshot-driven audio routing. Reads ExperienceSnapshot, drives the AudioGraph. */

import type { ExperienceSnapshot } from '@long18/engine-core/snapshot';
import { createAudioGraph, type AudioGraph } from '@long18/engine-audio/audio-graph';
import { createDucking, type DuckingController, type DuckingConfig } from '@long18/engine-audio/ducking';

export type AudioDirector = {
  /** Initialise / resume audio (call on first user gesture). */
  unlock: () => void;
  /** Sync with the latest experience snapshot. */
  sync: (snapshot: ExperienceSnapshot) => void;
  /** Release all audio resources. */
  stop: () => void;
  /** Direct access to the underlying graph (for stages that need to connect sources). */
  graph: AudioGraph;
  /** Ducking controller for foreground cue prioritisation. */
  ducking: DuckingController;
};

/** Create the audio director. */
export function createAudioDirector(duckingConfig?: Partial<DuckingConfig>): AudioDirector {
  const graph = createAudioGraph();
  const ducking = createDucking(graph, duckingConfig);

  return {
    unlock() {
      graph.unlock();
    },
    sync(snapshot: ExperienceSnapshot) {
      if (!graph.context) return;

      // Audio is off when either soundOn is false (user toggle) or audioOff is true (reduced motion)
      const audioEnabled = snapshot.soundOn && !snapshot.audioOff;

      // Muffle when audio is off, or during loading/gate/jumping phases
      const shouldMuffle =
        !audioEnabled ||
        snapshot.phase === 'loading' ||
        snapshot.phase === 'gate' ||
        snapshot.phase === 'jumping';

      graph.setRoute(shouldMuffle ? 'muffle' : 'direct');

      // Master gain follows audioEnabled (with smooth ramp)
      graph.setMasterGain(audioEnabled ? 1 : 0);
    },
    stop() {
      ducking.stop();
      graph.stop();
    },
    graph,
    ducking,
  };
}
