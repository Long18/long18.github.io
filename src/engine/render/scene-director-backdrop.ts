import { Color, type Scene } from 'three';

import type { SceneTone } from '../core/engine/snapshot';
import type { StagePalette } from '../stages/stage-context';
import { SCENE_DIRECTOR_TIMINGS } from './scene-director-config';

export type BackdropCrossfade = {
  sync: (scene: Scene, tone: SceneTone, palette: StagePalette, dt: number, reducedMotion: boolean) => void;
};

/** One paper field for light stages, one ink field for dark ones; stages draw on top of it. */
export function createBackdropCrossfade(): BackdropCrossfade {
  const current = new Color();
  const target = new Color();
  const next = new Color();
  let primed = false;
  let elapsed: number = SCENE_DIRECTOR_TIMINGS.backdropCrossfadeSec;

  return {
    sync(scene, tone, palette, dt, reducedMotion) {
      next.set(tone === 'light' ? palette.paper : palette.ink);
      if (!next.equals(target)) {
        target.copy(next);
        elapsed = 0;
      }
      const duration = SCENE_DIRECTOR_TIMINGS.backdropCrossfadeSec;
      if (!primed || reducedMotion || dt <= 0) {
        current.copy(target);
        elapsed = duration;
        primed = true;
      } else {
        elapsed += dt;
        current.lerp(target, Math.min(1, elapsed / duration));
      }
      scene.background = current;
    },
  };
}
