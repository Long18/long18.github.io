import { Color, type Scene } from 'three';

import type { SceneTone } from '../core/engine/snapshot';
import type { StagePalette } from '../stages/stage-context';
import { SCENE_DIRECTOR_TIMINGS } from './scene-director-config';

function backdropForTone(tone: SceneTone, palette: StagePalette): Color {
  const hex = tone === 'light' ? palette.paper : palette.ink;
  return new Color(hex);
}

export type BackdropCrossfade = {
  sync: (scene: Scene, tone: SceneTone, palette: StagePalette, dt: number, reducedMotion: boolean) => void;
};

export function createBackdropCrossfade(): BackdropCrossfade {
  const current = backdropForTone('dark', { ink: '#000', paper: '#fff' } as StagePalette);
  let target = current.clone();
  let elapsed: number = SCENE_DIRECTOR_TIMINGS.backdropCrossfadeSec;

  return {
    sync(scene, tone, palette, dt, reducedMotion) {
      const next = backdropForTone(tone, palette);
      if (!next.equals(target)) {
        target = next;
        elapsed = 0;
      }
      const duration = SCENE_DIRECTOR_TIMINGS.backdropCrossfadeSec;
      if (reducedMotion || dt <= 0) {
        current.copy(target);
        elapsed = duration;
      } else {
        elapsed += dt;
        const t = Math.min(1, elapsed / duration);
        current.lerp(target, t);
      }
      scene.background = current;
    },
  };
}