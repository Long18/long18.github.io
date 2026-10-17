import type { ActorPose } from '../../world/actors/actor-types';
import { BASIN, stackSideX } from '../../world/sets/stack/stack-basin-layout';
import { walkPhase } from '../../world/actors/walk-phase';
import { coinSlot } from './stack-slot';
import { coinWindows } from './stack-vars';

const COLORS = ['yellow', 'blue', 'red'] as const;

/** Carriers walk skill coins toward the basin and hide when the 3D arc starts. */
export function createStackCast(coins: readonly { name: string }[]): (
  t: number,
  _layout: unknown,
  time: number,
  hold?: number,
) => readonly ActorPose[] {
  const n = coins.length;
  const props = coins.map((c) => ({ kind: 'coin', ref: c.name }) as const);
  const all = coins.map(
    (_, i): ActorPose => ({
      id: `carrier-${i}`,
      color: COLORS[i % 3],
      x: 0,
      y: 0,
      scale: 1,
      facing: 1,
      action: 'carry',
      phase: 0,
      opacity: 0,
      world: { x: 0, z: 0 },
    }),
  );
  return (t, _layout, _time, hold = 0, speed = 0) => {
    for (let i = 0; i < n; i += 1) {
      const p = all[i]!;
      const { carry, drop } = coinWindows(t, i, n);
      const walk = carry > 0.4 ? (carry - 0.4) / 0.6 : 0;
      const side = coinSlot(i).side;
      const startX = stackSideX(side);
      const edgeX = side * (BASIN.radius + 0.9);
      p.scale = 1 + hold * 0.04;
      p.world!.x = startX + (edgeX - startX) * walk;
      p.world!.z = 0.4;
      p.facing = side > 0 ? -1 : 1;
      p.action = 'carry';
      p.phase = walkPhase(walk + speed * 0.12);
      p.world!.z = 0.4 + Math.sin(walk * Math.PI) * 0.15 + speed * 0.05;
      p.prop = props[i];
      p.opacity = walk > 0 && drop === 0 ? 1 : 0;
    }
    return all;
  };
}