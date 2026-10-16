import type { ActorLayout, ActorPose } from '../../actors/actor-types';
import { walkPhase } from '../../actors/walk-phase';
import { coinSlot } from './stack-slot';
import { coinWindows } from './stack-vars';

const COLORS = ['yellow', 'blue', 'red'] as const;
const MARGIN = 24;
const WIDE = 700;

/** One carrier per coin walks it to the pool over the coin's carry window (from the right at 700 px and up, alternating sides below), all to the same spot at the pool edge (walks are staggered so neighbours stay 40 px apart); it hides the moment the DOM coin's arc starts. Builds its pose array once. */
export function createStackCast(coins: readonly { name: string }[]): (t: number, layout: ActorLayout, time: number, hold?: number) => readonly ActorPose[] {
  const n = coins.length;
  const props = coins.map((c) => ({ kind: 'coin', ref: c.name }) as const);
  const slots = coins.map((_, i) => coinSlot(i));
  const all = coins.map((_, i): ActorPose => ({
    id: `carrier-${i}`, color: COLORS[i % 3], x: 0, y: 0, scale: 1, facing: 1, action: 'carry', phase: 0, opacity: 0,
  }));
  const none: readonly ActorPose[] = [];
  return (t, layout) => {
    const yard = layout.yard;
    const pool = layout.pool;
    if (!yard || !pool) return none;
    const wide = yard.w >= WIDE;
    const s = wide ? 1.2 : 0.9;
    const lo = yard.x + MARGIN;
    const hi = yard.x + yard.w - MARGIN;
    for (let i = 0; i < n; i += 1) {
      const p = all[i];
      const { carry, drop } = coinWindows(t, i, n);
      // Walk over the last 60% of the carry window: neighbours on one side stay apart.
      const walk = carry > 0.4 ? (carry - 0.4) / 0.6 : 0;
      const side = wide ? 1 : slots[i].side;
      const startX = side > 0 ? hi : lo;
      const edge = pool.x + pool.w / 2 + side * (pool.w / 2 + 16);
      const goalX = Math.min(hi, Math.max(lo, edge));
      p.scale = s;
      p.x = startX + (goalX - startX) * walk;
      p.y = yard.y + yard.h;
      p.facing = side > 0 ? -1 : 1;
      p.action = 'carry';
      p.phase = walkPhase(Math.abs(p.x - startX) / s);
      p.prop = props[i];
      p.opacity = walk > 0 && drop === 0 ? 1 : 0;
    }
    return all;
  };
}
