import { velocityVar } from '@long18/engine-core/scroll-velocity';
import type { ExperienceSnapshot } from '@long18/engine-core/snapshot';
import { applyVars } from '@long18/stages/dom-stage-host';
import { createMotion, MOTION_REST, motionVars, stepMotion } from '@long18/stages/covers/handover-motion';
import type { CameraShot } from '@long18/engine-world/camera-shot';
import { handoverShot } from './handover-shot';

/** The stage handover for one StageHost: steps the motion from the snapshot, writes its CSS variables on the root, bends the camera. */
export function createHandoverDriver(reducedMotion: boolean, style: CSSStyleDeclaration = document.documentElement.style) {
  const motion = createMotion();
  return {
    /** Once per frame: step the motion from the snapshot, write the CSS variables, bend `shot`. Nothing moves under reduced motion. */
    frame(snap: ExperienceSnapshot, dt: number, shot: CameraShot): void {
      if (reducedMotion) return;
      // Zero's stages 1 to 4 hand over inside the world (D43); the veil and rise only serve the explorer
      const input = { running: snap.phase === 'running' && snap.stageIndex > 3, index: snap.stageIndex, local: snap.localProgress, hold: snap.gate?.holdProgress ?? 0 };
      applyVars(style, { ...motionVars(stepMotion(motion, input, dt)), '--scroll-velocity': velocityVar(snap.scrollVelocity) });
      handoverShot(shot, motion);
    },
    reset: (): void => applyVars(style, { ...MOTION_REST, '--scroll-velocity': 0 }),
  };
}