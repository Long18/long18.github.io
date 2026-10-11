import type { ActorLayout, ActorPose } from '../../actors/actor-types';
import { walkPhase } from '../../actors/walk-phase';
import { beatWindow } from '../beat-window';
import { MATES } from './player-group';

const MARGIN = 24;
const MATE_GAP = 32;
const frac = (n: number) => n - Math.floor(n);
const pose = (id: string, color: ActorPose['color']): ActorPose => ({
  id, color, x: 0, y: 0, scale: 1, facing: 1, action: 'idle', phase: 0, opacity: 1,
});

/** The walker (yellow) walks in from the left to stand beside the card over t 0..0.6; the mates trail it and cheer once the bar is mostly full. */
export function createPlayerCast(): (t: number, layout: ActorLayout, time: number) => readonly ActorPose[] {
  const walker = pose('walker', 'yellow');
  const mates = MATES.map((m) => pose(`mate-${m.color}`, m.color));
  const all = [...mates, walker];
  const none: readonly ActorPose[] = [];
  return (t, layout, time) => {
    const card = layout.card;
    if (!card) return none;
    const feet = card.y + card.h;
    const startX = -60;
    const place = (p: ActorPose, scale: number, stop: number, lag: number) => {
      const walk = beatWindow(t, 0, 0.6 * lag);
      p.scale = scale;
      p.y = feet;
      p.x = startX + (stop - startX) * walk;
      const arrived = walk >= 1;
      p.action = arrived ? 'idle' : 'walk';
      p.phase = arrived ? frac(time * 0.5 + stop * 0.01) : walkPhase((p.x - startX) / scale);
    };
    // Scale and stops come from the room left of the card, so every actor keeps MARGIN.
    const room = card.x - MARGIN;
    const s = Math.max(0.7, Math.min(1.8, room / 130));
    const stop = Math.max(MARGIN + (18 + 2 * MATE_GAP) * s, card.x - 52 * s);
    place(walker, s, stop, 1);
    mates.forEach((p, i) => {
      place(p, s * 0.6, stop - (i + 1) * MATE_GAP * s, MATES[i].lag);
      if (t > 0.8 && p.action === 'idle') {
        p.action = 'cheer';
        p.phase = frac(time * 1.4 + i * 0.3);
      }
    });
    return all;
  };
}
