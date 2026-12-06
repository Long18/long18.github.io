import type { ExperienceSnapshot } from '@long18/engine-core/snapshot';
import { SEGMENTS } from '@long18/engine-core/segments';
import { zeroUrl } from '../world/zero/zero-assets';
import { BEDS, dragLevel, holdRate, moneyBurnVolume } from '@long18/engine-audio/zero-sound-levels';

const XP_DELAY_MS = 5500;
const SHATTER_DELAY_MS = 450; // Zero plays the glass once the pane starts to break, about 0.45 s into the gate
const BED_FILES = [...new Set(Object.values(BEDS).flatMap((list) => list.map(([file]) => file)))];

/** Zero's sounds (mp3 under `public/assets/zero/audio/`): beds that crossfade by stage, and one-shots on the beats. Armed by the first pointer press. */
export function createZeroSound() {
  const clips = new Map<string, HTMLAudioElement>();
  const clip = (name: string, loop = false) => {
    let audio = clips.get(name);
    if (!audio) {
      audio = new Audio(zeroUrl(`audio/${name}.mp3`));
      audio.loop = loop;
      audio.preload = 'auto';
      audio.preservesPitch = false; // Zero (Howler) changes pitch with rate
      clips.set(name, audio);
    }
    return audio;
  };
  const shot = (name: string, volume: number, rate = 1) => {
    const audio = clip(name);
    audio.volume = volume;
    audio.playbackRate = rate;
    audio.currentTime = 0;
    void audio.play().catch(() => {});
  };
  const loopAt = (name: string, volume: number, rate = 1) => {
    const audio = clip(name, true);
    audio.volume = Math.min(1, Math.max(0, volume));
    audio.playbackRate = rate;
    if (volume > 0.001 && audio.paused) void audio.play().catch(() => {});
    if (volume <= 0.001 && !audio.paused) audio.pause();
  };
  let armed = false;
  let on = false;
  let last: ExperienceSnapshot | null = null;
  let xpTimer = 0;
  let shatterTimer = 0;
  const levels = new Map<string, number>();
  let down = false;
  let speed = 0;
  let lastMove: { x: number; y: number; t: number } | null = null;
  let lastSync = performance.now();

  /** Beds ease towards their targets; during stage 1's hold Zero crossfades the two beds linearly with the hold. */
  const fadeBeds = (snap: ExperienceSnapshot) => {
    const stage = snap.phase === 'loading' || snap.phase === 'gate' ? '1' : snap.stageId;
    const targets = new Map<string, number>(BEDS[stage] ?? []);
    const hold = stage === '1' ? (snap.gate?.holdProgress ?? 0) : 0;
    for (const file of BED_FILES) {
      let level: number;
      if (hold > 0 && (file === 'amb_stage1' || file === 'amb_stage2-3')) level = (file === 'amb_stage1' ? 1 - hold : hold) * 0.55;
      else {
        const target = targets.get(file) ?? 0;
        const from = levels.get(file) ?? 0;
        level = from + (target - from) * 0.04;
      }
      levels.set(file, level);
      loopAt(file, on ? level : 0);
    }
  };

  const onDown = () => {
    armed = true;
    down = true;
  };
  const onUp = () => {
    down = false;
  };
  // Zero smooths pointer speed (px/s) as speed * 0.55 + (dist / dt) * 0.45 on each move
  const onMove = (e: PointerEvent) => {
    const now = performance.now();
    if (lastMove) {
      const dt = Math.max(1, now - lastMove.t) / 1000;
      speed = speed * 0.55 + (Math.hypot(e.clientX - lastMove.x, e.clientY - lastMove.y) / dt) * 0.45;
    }
    lastMove = { x: e.clientX, y: e.clientY, t: now };
  };

  return {
    attach() {
      window.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointermove', onMove);
      return () => {
        window.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointermove', onMove);
      };
    },
    sync(snap: ExperienceSnapshot) {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastSync) / 1000);
      lastSync = now;
      speed *= Math.exp(-5 * dt);
      on = armed && snap.soundOn;
      const prev = last;
      last = snap;
      if (!armed) return;
      // the drawing sound, while the gate's pointer is held
      const drag = dragLevel(speed);
      loopAt('fx_loader-drag', on && down && snap.phase === 'gate' ? drag.volume : 0, drag.rate);
      // stage 3's bills, summed into one loop
      loopAt('fx_money-burn', on && snap.phase === 'running' && snap.stageId === '3' ? moneyBurnVolume(snap.localProgress) : 0);
      if (on && prev) {
        if (prev.phase === 'gate' && snap.phase === 'running') {
          shot('fx_loader', 0.8);
          clearTimeout(xpTimer);
          xpTimer = window.setTimeout(() => shot('fx_xp-topup', 0.35), XP_DELAY_MS);
        }
        if (snap.stageId === '1' && prev.localProgress < 0.02 && snap.localProgress >= 0.02 && snap.phase === 'running') shot('fx_hand-entry', 0.8);
        if (!prev.gate?.holding && snap.gate?.holding) {
          const hold = clip('fx_hold-button');
          const seconds = SEGMENTS[snap.stageIndex]?.holdSeconds ?? 3;
          shot('fx_hold-button', 0.75, holdRate(hold.duration || 0, seconds));
          hold.currentTime = (snap.gate.holdProgress || 0) * (hold.duration || 0); // resume where the hold stands
        }
        if (prev.gate?.holding && !snap.gate?.holding) clips.get('fx_hold-button')?.pause();
        if (prev.stageId !== snap.stageId) {
          if (prev.stageId === '1' && snap.stageId === '2') {
            clearTimeout(shatterTimer);
            shatterTimer = window.setTimeout(() => shot('fx_glass-shatter', 0.85), SHATTER_DELAY_MS);
          }
          if (prev.stageId === '3' && snap.stageId === '4') shot('fx_tunnel', 1, 1 / 3);
        }
      }
      fadeBeds(snap);
    },
    stop() {
      clearTimeout(xpTimer);
      clearTimeout(shatterTimer);
      for (const audio of clips.values()) audio.pause();
      clips.clear();
      levels.clear();
    },
  };
}
