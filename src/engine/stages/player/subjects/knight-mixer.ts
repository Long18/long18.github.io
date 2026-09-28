import type { AnimationClip, Object3D } from 'three';
import { AnimationMixer, LoopOnce } from 'three';

export type KnightMixer = {
  tick: (dt: number, speed: number) => void;
  cheer: () => void;
  maybeCheerAtProgress: (progress: number, threshold: number) => void;
  dispose: () => void;
};

export function createKnightMixer(knight: Object3D, clips: AnimationClip[]): KnightMixer | null {
  if (clips.length === 0) return null;
  const mixer = new AnimationMixer(knight);
  const idle = mixer.clipAction(clips.find((c) => c.name === 'Idle') ?? clips[0]);
  const cheerClip = clips.find((c) => c.name === 'Cheer');
  const cheer = cheerClip ? mixer.clipAction(cheerClip) : null;
  idle.play();
  if (cheer) {
    cheer.setLoop(LoopOnce, 1);
    mixer.addEventListener('finished', () => {
      idle.reset().fadeIn(0.3).play();
    });
  }
  let cheered = false;
  return {
    tick(dt, speed) {
      if (dt <= 0) return;
      mixer.timeScale = Math.max(0.3, 1 + 3 * speed);
      mixer.update(dt);
    },
    cheer() {
      if (!cheer || cheer.isRunning()) return;
      idle.fadeOut(0.3);
      cheer.reset().fadeIn(0.3).play();
    },
    maybeCheerAtProgress(progress, threshold) {
      if (progress >= threshold && progress < 0.9 && !cheered) {
        cheered = true;
        this.cheer();
      }
      if (progress < threshold) cheered = false;
    },
    dispose() {
      mixer.stopAllAction();
    },
  };
}