import { ACTOR_HEIGHT_PX, type ActorLayout, type ActorPose } from '../../world/actors/actor-types';
import { walkPhase } from '../../world/actors/walk-phase';
import { roadArcLength, roadPoint, roadTangent, spawnBeside } from '../../world/sets/timeline/timeline-road-curve';
import { beatWindow } from '../beat-window';
import { signMark } from './timeline-vars';

const COLORS = ['yellow', 'blue', 'red'] as const;
const AFTER = 0.14;
const WORLD_H = 2;
const frac = (n: number) => n - Math.floor(n);
const pose = (id: string, color: ActorPose['color']): ActorPose => ({
  id, color, x: 0, y: 0, scale: 1, facing: 1, action: 'idle', phase: 0, opacity: 1,
});

const faceAlong = (dx: number): 1 | -1 => (dx >= 0 ? 1 : -1);

/** Yellow runner on the 3D road; spawns jump and wave beside each sign mark. */
export function createTimelineCast(
  n: number,
): (t: number, layout: ActorLayout, time: number, hold?: number, speed?: number) => readonly ActorPose[] {
  const runner = pose('runner', 'yellow');
  const crew = Array.from({ length: n }, (_, i) => pose(`spawn-${i}`, COLORS[(i + 1) % 3]));
  const all = [runner, ...crew];
  return (t, _layout, time, _hold, speed = 0) => {
    const s = 1;
    runner.scale = s;
    const run = roadPoint(t);
    const tan = roadTangent(t);
    runner.world = { x: run.x, z: run.z };
    runner.facing = faceAlong(tan.dx);
    runner.turn = Math.atan2(tan.dx, -tan.dz);
    const distPx = roadArcLength(t) * (ACTOR_HEIGHT_PX / WORLD_H) * s;
    const running = t > 0 && t < 1;
    runner.action = running ? 'run' : 'idle';
    runner.phase = running ? walkPhase(distPx + speed * 28) : frac(time * 0.5);
    for (let i = 0; i < n; i += 1) {
      const p = crew[i]!;
      const mark = signMark(i, n);
      const span = Math.min(AFTER, 1 - mark);
      const jump = beatWindow(t, mark, mark + span * 0.4);
      const wave = beatWindow(t, mark + span * 0.4, mark + span * 0.8);
      const beside = spawnBeside(mark);
      p.scale = s;
      p.world = { x: beside.x, z: beside.z };
      p.facing = faceAlong(roadTangent(mark).dx);
      p.opacity = t >= mark ? 1 : 0;
      if (wave >= 1) { p.action = 'idle'; p.phase = frac(time * 0.5 + i * 0.3); }
      else if (jump >= 1) { p.action = 'wave'; p.phase = frac(wave * 2 + time * 0.4); }
      else { p.action = 'jump'; p.phase = jump; }
    }
    return all;
  };
}