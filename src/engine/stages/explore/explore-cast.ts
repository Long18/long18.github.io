import type { ActorLayout, ActorPose } from '../../actors/actor-types';

const PROFILE = 1.1;
const frac = (n: number) => n - Math.floor(n);

/** One red guide stands at the bottom-left of the map frame and idles; while a marker card is open (a `card` anchor exists) it faces the card and points. Builds its pose once. */
export function createExploreCast(): (t: number, layout: ActorLayout, time: number) => readonly ActorPose[] {
  const guide: ActorPose = { id: 'guide', color: 'red', x: 0, y: 0, scale: 1, facing: 1, action: 'idle', phase: 0, opacity: 1 };
  const all = [guide];
  const none: readonly ActorPose[] = [];
  return (_t, layout, time) => {
    const frame = layout.frame;
    if (!frame) return none;
    const card = layout.card;
    guide.scale = Math.max(0.8, Math.min(1, frame.h / 400));
    guide.x = frame.x + 24 + 28 * guide.scale;
    guide.y = frame.y + frame.h - 14;
    if (card) {
      guide.facing = card.x + card.w / 2 < guide.x ? -1 : 1; // the card can sit left of the guide on a narrow frame
      guide.action = 'point';
      guide.phase = 1;
      guide.turn = PROFILE;
    } else {
      guide.facing = 1;
      guide.action = 'idle';
      guide.phase = frac(time * 0.5);
      guide.turn = undefined;
    }
    return all;
  };
}
