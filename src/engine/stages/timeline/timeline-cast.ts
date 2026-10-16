import type { ActorLayout, ActorPose } from '../../actors/actor-types';
import { walkPhase } from '../../actors/walk-phase';
import { beatWindow } from '../beat-window';
import { roadY } from './timeline-road';
import { signMark } from './timeline-vars';

const COLORS = ['yellow', 'blue', 'red'] as const;
const BESIDE = 44; // a spawn stands this far left of its sign, so the runner at the mark is 40 px clear
const AFTER = 0.14;
const frac = (n: number) => n - Math.floor(n);
const pose = (id: string, color: ActorPose['color']): ActorPose => ({
  id, color, x: 0, y: 0, scale: 1, facing: 1, action: 'idle', phase: 0, opacity: 1,
});

/** A yellow runner `run`s along the road at the scroll's x; at each sign mark a new actor (blue, red, yellow...) `jump`s out beside it, `wave`s once, then idles on the road. Builds its pose array once. */
export function createTimelineCast(n: number): (t: number, layout: ActorLayout, time: number) => readonly ActorPose[] {
  const runner = pose('runner', 'yellow');
  const crew = Array.from({ length: n }, (_, i) => pose(`spawn-${i}`, COLORS[(i + 1) % 3]));
  const all = [runner, ...crew];
  const none: readonly ActorPose[] = [];
  return (t, layout, time) => {
    const track = layout.track;
    if (!track) return none;
    const s = Math.max(0.7, Math.min(1, (track.h * 0.5 - 32) / 64));
    runner.scale = s;
    runner.x = track.x + t * track.w;
    runner.y = track.y + roadY(t) * track.h;
    const running = t > 0 && t < 1;
    runner.action = running ? 'run' : 'idle';
    runner.phase = running ? walkPhase((runner.x - track.x) / s) : frac(time * 0.5);
    for (let i = 0; i < n; i += 1) {
      const p = crew[i];
      const mark = signMark(i, n);
      const span = Math.min(AFTER, 1 - mark); // windows shrink so t = 1 always ends idle
      const jump = beatWindow(t, mark, mark + span * 0.4);
      const wave = beatWindow(t, mark + span * 0.4, mark + span * 0.8);
      p.scale = s;
      p.x = track.x + mark * track.w - BESIDE;
      p.y = track.y + roadY(mark) * track.h;
      p.opacity = t >= mark ? 1 : 0;
      if (wave >= 1) { p.action = 'idle'; p.phase = frac(time * 0.5 + i * 0.3); }
      else if (jump >= 1) { p.action = 'wave'; p.phase = frac(wave * 2 + time * 0.4); }
      else { p.action = 'jump'; p.phase = jump; }
    }
    return all;
  };
}
