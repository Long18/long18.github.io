/** Reduced motion audio path: automatically disables audio when prefers-reduced-motion is set. */

import type { ExperienceSnapshot } from '@long18/engine-core/snapshot';
import { createAudioDirector, type AudioDirector } from '@long18/engine-audio/audio-director';
import { prefersReducedMotion } from '@long18/engine-core/motion';

export type ReducedMotionAudio = {
  /** The underlying audio director. */
  director: AudioDirector;
  /** Current reduced motion preference (cached on creation). */
  prefersReduced: boolean;
  /** Sync with the latest experience snapshot. */
  sync: (snapshot: ExperienceSnapshot) => void;
  /** Release all audio resources. */
  stop: () => void;
};

/**
 * Create the reduced motion audio controller.
 * When reduced motion is preferred, audio is automatically turned off via the audioOff intent.
 * The audioOff flag is separate from the user's manual soundOn toggle.
 */
export function createReducedMotionAudio(): ReducedMotionAudio {
  const director = createAudioDirector();
  const prefersReduced = prefersReducedMotion();

  return {
    director,
    prefersReduced,
    sync(snapshot: ExperienceSnapshot) {
      // When reduced motion is preferred, force audioOff to true
      // This is separate from soundOn (user's manual toggle)
      const effectiveAudioOff = prefersReduced || snapshot.audioOff;

      // Create a modified snapshot with audioOff forced on for reduced motion
      const effectiveSnapshot: ExperienceSnapshot = {
        ...snapshot,
        audioOff: effectiveAudioOff,
      };

      director.sync(effectiveSnapshot);
    },
    stop() {
      director.stop();
    },
  };
}
