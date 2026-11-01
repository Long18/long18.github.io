import type { ActorLayout, ActorPose } from '../../world/actors/actor-types';
import { TURN } from '../../world/actors/jelly-person';
import { walkPhase } from '../../world/actors/walk-phase';
import { beatWindow } from '../beat-window';
import { playerHeroWorld, playerMateWorld } from '../../world/sets/player/player-layout';
import { MATES } from './player-group';

const HERO_SCALE = 1.15;
const MATE_SCALE = 0.72;
const frac = (n: number) => n - Math.floor(n);

const pose = (id: string, color: ActorPose['color']): ActorPose => ({
  id,
  color,
  x: 0,
  y: 0,
  scale: 1,
  facing: 1,
  action: 'idle',
  phase: 0,
  opacity: 1,
  world: { x: 0, z: 0 },
});

/** Yellow hero on the podium; mates walk in from the left and cheer near the end. */
export function createPlayerCast(): (
  t: number,
  layout: ActorLayout,
  time: number,
  hold?: number,
  speed?: number,
) => readonly ActorPose[] {
  const walker = pose('walker', 'yellow');
  const mates = MATES.map((m) => pose(`mate-${m.color}`, m.color));
  const all = [...mates, walker];
  return (t, _layout, time, _hold, speed = 0) => {
    const cheerBoost = speed * 2.2;
    const hero = playerHeroWorld(t);
    walker.world = hero;
    walker.scale = HERO_SCALE;
    walker.y = 0;
    const arrived = beatWindow(t, 0, 0.6) >= 1;
    walker.action = arrived ? 'idle' : 'walk';
    walker.phase = arrived ? frac(time * 0.5) : walkPhase((hero.x + 5) / HERO_SCALE);
    walker.facing = 1;
    // Slow turntable on the podium once it has walked in.
    walker.turn = arrived ? TURN + time * 0.5 : TURN;
    mates.forEach((p, i) => {
      p.world = playerMateWorld(i, t, MATES[i].lag);
      p.scale = MATE_SCALE;
      const mateIn = beatWindow(t, 0, 0.6 * MATES[i].lag) >= 1;
      p.action = t > 0.8 && mateIn ? 'cheer' : mateIn ? 'idle' : 'walk';
      p.phase =
        p.action === 'walk' ? walkPhase(p.world.x + 5) : frac(time * 1.4 + i * 0.3 + cheerBoost);
      p.facing = 1;
    });
    return all;
  };
}