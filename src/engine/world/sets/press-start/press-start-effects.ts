import { Group } from 'three';

import { createPointPool } from '../../effects/point-pool';
import { chipTexture, puffTexture, starTexture } from '../../effects/sprite-textures';
import { PRESS_ACTORS, PRESS_GROUPS } from './press-start-layout';
import { newTalkState, reactionOf, talkState } from './press-start-talk';

const TAU = Math.PI * 2;
const CONFETTI = [
  [0.96, 0.76, 0.1],
  [0.42, 0.56, 0.68],
  [0.78, 0.29, 0.23],
  [1, 1, 1],
] as const;
const HOLD_BURST = 0.85;
const coin = { x: 0, y: 0, z: 0 };
const st = newTalkState();

/** Deterministic spread in -1..1 from an integer; no per-frame randomness. */
const spread = (n: number) => Math.sin(n * 12.9898) * 0.5 + Math.sin(n * 78.233) * 0.5;

type Fountain = { count: number; coinAt(i: number, out: { x: number; y: number; z: number }): void };

/** Dust at jump landings, glints on the fountain coins, a confetti burst when the hold completes. Pooled; silent under reduced motion. */
export function buildPressEffects(opts: { fountain: Fountain; reduced: boolean; low: boolean; hiddenGroups: readonly number[] }) {
  const { fountain, reduced, low, hiddenGroups } = opts;
  const root = new Group();
  root.name = 'effects';
  root.visible = !reduced;
  const dust = createPointPool({ max: 36, size: 0.85, texture: puffTexture(), gravity: 0.4, fade: 'out' });
  const glints = createPointPool({ max: 24, size: 0.4, texture: starTexture(), gravity: -0.2, fade: 'twinkle' });
  const confetti = createPointPool({ max: low ? 40 : 100, size: 0.32, texture: chipTexture(), gravity: 7, fade: 'out' });
  root.add(dust.points, glints.points, confetti.points);
  const prevTurn: number[] = PRESS_GROUPS.map(() => -1);
  let glintClock = 0;
  let glintCount = 0;
  let burst = false;
  let burstCount = 0;

  const puff = (x: number, z: number) => {
    for (let k = 0; k < 6; k += 1) {
      const a = (k / 6) * TAU + spread(burstCount + k) * 0.3;
      dust.emit(x + Math.cos(a) * 0.2, 0.12, z + Math.sin(a) * 0.2, Math.cos(a) * 1.1, 0.5, Math.sin(a) * 1.1, 0.7, 1, 1, 1);
    }
    burstCount += 1;
  };

  return {
    root,
    update(time: number, dt: number, hold: number) {
      if (reduced) return;
      PRESS_GROUPS.forEach((_pair, g) => {
        if (hiddenGroups.includes(g)) return;
        talkState(g, time, st);
        const last = prevTurn[g]!;
        prevTurn[g] = st.turn;
        // The listener of the previous turn lands at the very start of this one.
        if (last >= 0 && st.turn === last + 1 && reactionOf(g, last) === 'jump') {
          const who = PRESS_ACTORS[last % 2 === 0 ? PRESS_GROUPS[g]![1] : PRESS_GROUPS[g]![0]]!;
          puff(who.x, who.z);
        }
      });
      if (!low) {
        glintClock += dt * 7;
        while (glintClock >= 1) {
          glintClock -= 1;
          fountain.coinAt(glintCount * 5, coin);
          const j = spread(glintCount + 3);
          glints.emit(coin.x + j * 0.45, coin.y + 0.3 + Math.abs(j) * 0.2, coin.z + 0.2, 0, 0.35, 0, 0.55, 1, 0.92, 0.55);
          glintCount += 1;
        }
      }
      if (hold >= HOLD_BURST && !burst) {
        burst = true;
        const n = low ? 36 : 90;
        for (let k = 0; k < n; k += 1) {
          const a = (k / n) * TAU * 3 + spread(k) * 0.5;
          const up = 5.5 + Math.abs(spread(k + 40)) * 3;
          const out = 1.5 + Math.abs(spread(k + 80)) * 3;
          const c = CONFETTI[k % CONFETTI.length]!;
          confetti.emit(Math.cos(a) * 0.5, 2.6, -0.8 + Math.sin(a) * 0.4, Math.cos(a) * out, up, Math.sin(a) * out * 0.6, 1.6 + Math.abs(spread(k + 7)) * 0.7, c[0], c[1], c[2]);
        }
      } else if (hold < 0.5) burst = false;
      dust.step(dt);
      glints.step(dt);
      confetti.step(dt);
    },
    dispose() {
      dust.dispose();
      glints.dispose();
      confetti.dispose();
    },
  };
}
