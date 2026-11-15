import type { ExperienceSnapshot } from '../core/snapshot';
import { zeroUrl } from '../world/zero/zero-assets';

/** Which looping bed plays on each stage, and the volume Zero gives it. */
const BEDS: Record<string, { file: string; volume: number }> = {
  '1': { file: 'amb_stage1', volume: 0.55 },
  '2': { file: 'amb_stage2-3', volume: 0.55 },
  '3': { file: 'amb_stage2-3', volume: 0.55 },
  '4': { file: 'amb_stage4-5', volume: 0.8 },
  '5': { file: 'amb_stage5', volume: 0.7 },
};
const XP_DELAY_MS = 5500;

/** Zero's sounds (mp3 under `public/assets/zero/audio/`): beds that crossfade by stage, and one-shots on the beats. Armed by the first pointer press. */
export function createZeroSound() {
  const clips = new Map<string, HTMLAudioElement>();
  const clip = (name: string, loop = false) => {
    let audio = clips.get(name);
    if (!audio) {
      audio = new Audio(zeroUrl(`audio/${name}.mp3`));
      audio.loop = loop;
      audio.preload = 'auto';
      clips.set(name, audio);
    }
    return audio;
  };
  const shot = (name: string, volume: number) => {
    const audio = clip(name);
    audio.volume = volume;
    audio.currentTime = 0;
    void audio.play().catch(() => {});
  };
  let armed = false;
  let on = false;
  let last: ExperienceSnapshot | null = null;
  let xpTimer = 0;
  let bed = '';
  const levels = new Map<string, number>();

  const fadeBeds = (wanted: string) => {
    for (const { file, volume } of Object.values(BEDS)) {
      const audio = clip(file, true);
      const target = on && file === wanted ? volume : 0;
      const level = (levels.get(file) ?? 0) + (target - (levels.get(file) ?? 0)) * 0.04;
      levels.set(file, level);
      audio.volume = Math.min(1, Math.max(0, level));
      if (level > 0.01 && audio.paused) void audio.play().catch(() => {});
      if (level <= 0.01 && target === 0 && !audio.paused) audio.pause();
    }
  };

  const onDown = () => {
    armed = true;
    if (last?.phase === 'gate' && on) {
      const drag = clip('fx_loader-drag', true);
      drag.volume = 0.2;
      void drag.play().catch(() => {});
    }
  };
  const onUp = () => clips.get('fx_loader-drag')?.pause();

  return {
    attach() {
      window.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
      return () => {
        window.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
      };
    },
    sync(snap: ExperienceSnapshot) {
      on = armed && snap.soundOn;
      const prev = last;
      last = snap;
      if (!armed) return;
      if (on && prev) {
        if (prev.phase === 'gate' && snap.phase === 'running') {
          shot('fx_loader', 0.8);
          clearTimeout(xpTimer);
          xpTimer = window.setTimeout(() => shot('fx_xp-topup', 0.35), XP_DELAY_MS);
        }
        if (snap.stageId === '1' && prev.localProgress < 0.02 && snap.localProgress >= 0.02 && snap.phase === 'running') shot('fx_hand-entry', 0.8);
        if (!prev.gate?.holding && snap.gate?.holding) shot('fx_hold-button', 0.75);
        if (prev.gate?.holding && !snap.gate?.holding) clips.get('fx_hold-button')?.pause();
        if (prev.stageId !== snap.stageId) {
          if (prev.stageId === '1' && snap.stageId === '2') shot('fx_glass-shatter', 0.85);
          if (prev.stageId === '3' && snap.stageId === '4') shot('fx_tunnel', 1);
        }
      }
      bed = snap.phase === 'loading' || snap.phase === 'gate' ? '1' : snap.stageId;
      fadeBeds(BEDS[bed]?.file ?? 'amb_stage1');
    },
    stop() {
      clearTimeout(xpTimer);
      for (const audio of clips.values()) audio.pause();
      clips.clear();
      levels.clear();
    },
  };
}
