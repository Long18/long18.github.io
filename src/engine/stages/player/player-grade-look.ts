import { neutralGradeLook, type GradeLook } from '../../render/grade-config';
import { beatWindow } from '../beat-window';
import type { PlayerBeatWindows } from './player-config';

function smoothstep(t: number): number {
  const x = t < 0 ? 0 : t > 1 ? 1 : t;
  return x * x * (3 - 2 * x);
}

/** Grade target for Stage 1 from scroll progress and post-gate colour seep. */
export function gradeLookForPlayer(
  progress: number,
  seep: number,
  beats: PlayerBeatWindows,
  rays: number,
  maxRayOpacity: number,
): GradeLook {
  const base = neutralGradeLook();
  const hold = beatWindow(progress, beats.exitLook.from, beats.exitLook.to);
  const amber = 1 - (1 - Math.min(Math.max((progress - beats.exitLook.from) / (beats.exitLook.to - beats.exitLook.from), 0), 1)) ** 2;
  const saturation = 0.15 + 0.85 * smoothstep(Math.min(seep, 1));

  return {
    ...base,
    exposure: 1 + (0.44 - 1) * hold,
    contrast: 1 + (1.54 - 1) * hold,
    saturation,
    tintAmount: 0.5 * amber,
    rays: maxRayOpacity * rays,
    raysAt: [0.52, 0.1],
  };
}