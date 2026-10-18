import type { ActorLayout, ActorPose } from '../../world/actors/actor-types';
import { pressCrowdWorld, pressTrioWorld } from '../../world/sets/press-start/press-start-layout';
import { CROWD, CROWD_SCALE } from './press-start-crowd';

const TRIO = ['yellow', 'blue', 'red'] as const;
const TRIO_SCALE = 1.15;
const frac = (n: number) => n - Math.floor(n);

const pose = (id: string, color: ActorPose['color'], scale: number): ActorPose => ({
  id,
  color,
  x: 0,
  y: 0,
  scale,
  facing: 1,
  action: 'idle',
  phase: 0,
  opacity: 1,
  world: { x: 0, z: 0 },
});

/** Trio on the pedestal, crowd in an arc; red points down toward the hold pill. */
export function createPressStartCast(): (
  t: number,
  layout: ActorLayout,
  time: number,
  hold?: number,
  speed?: number,
) => readonly ActorPose[] {
  const crowd = CROWD.map((m, i) => ({ ...pose(`crowd-${i}`, m.color, CROWD_SCALE[m.size]), crowd: true }));
  const trio = TRIO.map((c, i) => {
    const p = pose(`trio-${c}`, c, TRIO_SCALE);
    p.world = pressTrioWorld(i as 0 | 1 | 2);
    return p;
  });
  const all = [...crowd, ...trio];
  const ranks = { left: 0, right: 0 };
  for (let i = 0; i < CROWD.length; i += 1) {
    const m = CROWD[i];
    const k = ranks[m.side]++;
    const w = pressCrowdWorld(m.side, k, i % 2);
    crowd[i].world = w;
    crowd[i].facing = m.side === 'left' ? 1 : -1;
  }
  trio[0].facing = 1;
  trio[1].facing = 1;
  trio[2].facing = -1;
  return (_t, _layout, time, _hold, speed = 0) => {
    const sway = speed * 1.8;
    CROWD.forEach((_m, i) => {
      const p = crowd[i];
      const wave = frac(time / 3 + i * 0.37) < 0.4;
      p.action = wave ? 'wave' : 'idle';
      p.phase = frac(time * (wave ? 1.3 : 0.5) + i * 0.23 + sway);
      p.turn = sway * 0.15 * (i % 2 === 0 ? 1 : -1);
    });
    trio.forEach((p, i) => {
      p.action = 'idle';
      p.phase = frac(time * 0.5 + i * 0.3);
    });
    const red = trio[2];
    red.action = 'point';
    red.phase = time === 0 ? 1 : Math.min(1, time * 1.5 + 0.05);
    red.turn = 0.42;
    return all;
  };
}