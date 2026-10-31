import type { ActorAction } from '../../actors/actor-types';
import { PRESS_ACTORS, PRESS_GROUPS } from './press-start-layout';

/** Seconds one speaker holds the floor. */
export const TALK_TURN = 2.4;
/** Bubble faces: 0 gamepad, 1 coin, 2 "!", 3 "?", 4..9 the words `bubble-1..6`. */
export const BUBBLE_FACES = 10;
export const BUBBLE_BANG = 2;
/** Face index of the "typing" dots, shown for the first `TYPING_S` seconds of a turn before the word or icon. */
export const BUBBLE_TYPING = BUBBLE_FACES;
export const TYPING_S = 0.5;

/** The face a bubble wears `p` (0..1) into a turn whose face is `bubble`: typing dots first, then the real one. */
export const bubbleFaceAt = (p: number, bubble: number): number => (p * TALK_TURN < TYPING_S ? BUBBLE_TYPING : bubble);

export type Reaction = 'none' | 'jump' | 'cheer' | 'kick';
export type TalkState = {
  /** Cast index of who talks and who listens. */
  speaker: number;
  listener: number;
  /** Turn counter and 0..1 progress inside it. */
  turn: number;
  p: number;
  reaction: Reaction;
  bubble: number;
  /** Nobody talks this turn (the back pair and the pedestal pair take turns being loud so their bubbles do not stack). */
  quiet: boolean;
};
export const newTalkState = (): TalkState => ({ speaker: 0, listener: 0, turn: 0, p: 0, reaction: 'none', bubble: 0, quiet: false });

const REACTIONS: readonly Reaction[] = ['jump', 'cheer', 'kick', 'none', 'none', 'cheer', 'none'];
/** Groups 2 (back) and 3 (pedestal) are silent on alternate turns, so one of them is always talking. */
export const quietOf = (g: number, n: number): boolean => g >= 2 && (n + g) % 2 === 1;

/** Reaction at the end of turn `n` of group `g`; the pedestal pair never kicks a coin. */
export function reactionOf(g: number, n: number): Reaction {
  if (quietOf(g, n)) return 'none';
  const r = REACTIONS[(((n * 5 + g * 3) % 7) + 7) % 7]!;
  return g === 3 && r === 'kick' ? 'jump' : r;
}

/** Who speaks, who reacts and which bubble shows in group `g` at `time`: a pure function, groups staggered by 0.9 s. */
export function talkState(g: number, time: number, out: TalkState = newTalkState()): TalkState {
  const x = Math.max(0, time) / TALK_TURN + g * 0.375;
  const n = Math.floor(x);
  const [a, b] = PRESS_GROUPS[g]!;
  out.turn = n;
  out.p = x - n;
  out.speaker = n % 2 === 0 ? a : b;
  out.listener = n % 2 === 0 ? b : a;
  out.quiet = quietOf(g, n);
  out.reaction = reactionOf(g, n);
  out.bubble = (n * 3 + g * 2 + 1) % BUBBLE_FACES;
  return out;
}

const frac = (v: number) => v - Math.floor(v);
const REACT_AT = 0.6;
const KICK_AT = 0.5;

/** Action and phase for one member of a group at `time`. */
export function talkAction(s: TalkState, isSpeaker: boolean, time: number, out: { action: ActorAction; phase: number }) {
  if (s.quiet) {
    out.action = 'idle';
    out.phase = frac(time * 0.5 + (isSpeaker ? s.speaker : s.listener) * 0.19);
    return;
  }
  if (isSpeaker) {
    const kick = s.reaction === 'kick' && s.p >= KICK_AT;
    out.action = kick ? 'drop' : 'talk';
    out.phase = kick ? (s.p - KICK_AT) / (1 - KICK_AT) : frac(time * 1.1 + s.speaker * 0.17);
    return;
  }
  if (s.reaction === 'jump' && s.p >= REACT_AT) {
    out.action = 'jump';
    out.phase = (s.p - REACT_AT) / (1 - REACT_AT);
  } else if (s.reaction === 'cheer' && s.p >= REACT_AT) {
    out.action = 'cheer';
    out.phase = frac(time * 1.6 + s.listener * 0.13);
  } else {
    out.action = 'idle';
    out.phase = frac(time * 0.5 + s.listener * 0.19);
  }
}

/** Bubble opacity and scale over a turn: pops in with overshoot, fades out before the next speaker. */
export function bubbleEnvelope(p: number, out: { scale: number; alpha: number }) {
  const u = Math.min(1, Math.max(0, (p - 0.04) / 0.14));
  const c = 2.2;
  const back = u === 1 ? 1 : 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2;
  out.scale = u === 0 ? 0 : back;
  out.alpha = Math.min(1, Math.max(0, (0.94 - p) / 0.12)) * (u > 0 ? 1 : 0);
}

/** Position of the kicked coin (a short arc speaker to listener) or false when none is in flight. */
export function kickCoin(s: TalkState, out: { x: number; y: number; z: number }): boolean {
  if (s.reaction !== 'kick' || s.p < 0.55) return false;
  const u = (s.p - 0.55) / 0.45;
  const from = PRESS_ACTORS[s.speaker]!;
  const to = PRESS_ACTORS[s.listener]!;
  out.x = from.x + (to.x - from.x) * u;
  out.z = from.z + (to.z - from.z) * u;
  out.y = 0.5 + Math.sin(u * Math.PI) * 0.9;
  return true;
}
