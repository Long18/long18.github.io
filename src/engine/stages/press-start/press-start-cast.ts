import type { ActorLayout, ActorPose } from '../../actors/actor-types';
import { CROWD, CROWD_SCALE } from './press-start-crowd';

const TRIO = ['yellow', 'blue', 'red'] as const;
const pose = (id: string, color: ActorPose['color'], scale: number): ActorPose => ({
  id, color, x: 0, y: 0, scale, facing: 1, action: 'idle', phase: 0, opacity: 1,
});
const frac = (n: number) => n - Math.floor(n);

/** Crowd (back) then trio (front): the crowd idles and waves on staggered offsets, red points at the hold pill. Builds its pose array once. */
export function createPressStartCast(): (t: number, layout: ActorLayout, time: number) => readonly ActorPose[] {
  const crowd = CROWD.map((m, i) => ({ ...pose(`crowd-${i}`, m.color, CROWD_SCALE[m.size]), crowd: true }));
  const trio = TRIO.map((c) => pose(`trio-${c}`, c, 2));
  const all = [...crowd, ...trio];
  const none: readonly ActorPose[] = [];
  return (_t, layout, time) => {
    const ground = layout.baseline;
    if (!ground) return none;
    const cx = ground.x + ground.w / 2;
    const feet = ground.y + ground.h - 2;
    const s = ground.w < 640 ? 1.4 : 2;
    const gap = 46 * s;
    const sides = { left: 0, right: 0 };
    CROWD.forEach((m, i) => {
      const k = sides[m.side]++;
      const p = crowd[i];
      const dir = m.side === 'left' ? -1 : 1;
      p.x = cx + dir * (gap + 70 + k * 52 * (ground.w < 640 ? 0.8 : 1));
      p.y = feet - (i % 2) * 4;
      p.facing = dir === 1 ? -1 : 1;
      const wave = frac(time / 3 + i * 0.37) < 0.4;
      p.action = wave ? 'wave' : 'idle';
      p.phase = frac(time * (wave ? 1.3 : 0.5) + i * 0.23);
      // The array stays fixed; a crowd actor that would be cut by an edge is hidden instead.
      p.opacity = p.x - 30 * p.scale < 0 || p.x + 30 * p.scale > ground.w ? 0 : 1;
    });
    trio.forEach((p, i) => {
      p.scale = s;
      p.x = cx + (i - 1) * gap;
      p.y = feet + 6;
      p.facing = i === 2 ? -1 : 1;
      p.action = 'idle';
      p.phase = frac(time * 0.5 + i * 0.3);
    });
    const red = trio[2];
    const pill = layout.pill;
    if (pill) red.facing = pill.x + pill.w / 2 < red.x ? -1 : 1;
    red.action = 'point';
    red.phase = time === 0 ? 1 : Math.min(1, time * 1.5 + 0.05);
    red.turn = 1.2;
    return all;
  };
}
