import { describe, expect, it } from 'vitest';

import { PRESS_GROUPS } from '../../../../src/engine/world/sets/press-start/press-start-layout';
import {
  BUBBLE_FACES,
  BUBBLE_TYPING,
  TYPING_S,
  bubbleFaceAt,
  bubbleEnvelope,
  kickCoin,
  newTalkState,
  reactionOf,
  TALK_TURN,
  talkAction,
  talkState,
} from '../../../../src/engine/world/sets/press-start/press-start-talk';

describe('press-start conversation schedule', () => {
  it('is a pure function of time', () => {
    for (const g of [0, 1, 2, 3]) expect(talkState(g, 7.3)).toEqual(talkState(g, 7.3));
  });
  it('hands the floor to the partner every turn', () => {
    for (const g of [0, 1, 2, 3]) {
      const a = talkState(g, 0.1);
      const b = talkState(g, TALK_TURN + 0.1);
      expect(PRESS_GROUPS[g]).toContain(a.speaker);
      expect(a.speaker).not.toBe(a.listener);
      expect(b.speaker).toBe(a.listener);
      expect(b.turn).toBe(a.turn + 1);
    }
  });
  it('staggers the groups and keeps progress inside 0..1', () => {
    expect(talkState(0, 1).p).not.toBeCloseTo(talkState(1, 1).p);
    for (let t = 0; t < 60; t += 0.37) {
      const s = talkState(2, t);
      expect(s.p).toBeGreaterThanOrEqual(0);
      expect(s.p).toBeLessThan(1);
      expect(s.bubble).toBeGreaterThanOrEqual(0);
      expect(s.bubble).toBeLessThan(BUBBLE_FACES);
    }
  });
  it('mixes reactions over a minute and never has the pedestal pair kick a coin', () => {
    const seen = new Set<string>();
    for (let n = 0; n < 30; n += 1) {
      for (const g of [0, 1, 2]) seen.add(reactionOf(g, n));
      expect(reactionOf(3, n)).not.toBe('kick');
    }
    expect([...seen].sort()).toEqual(['cheer', 'jump', 'kick', 'none']);
  });
  it('lets the speaker talk and the listener idle, then react in the turn tail', () => {
    const out = { action: 'idle' as const, phase: 0 } as { action: string; phase: number };
    let jumped = false;
    for (let n = 0; n < 14 && !jumped; n += 1) {
      const s = talkState(0, n * TALK_TURN + 0.2);
      talkAction(s, true, 1, out as never);
      expect(['talk', 'drop']).toContain(out.action);
      talkAction(s, false, 1, out as never);
      expect(out.action).toBe('idle');
      if (s.reaction === 'jump') {
        const tail = talkState(0, n * TALK_TURN + 0.97 * TALK_TURN);
        talkAction(tail, false, 1, out as never);
        expect(out.action).toBe('jump');
        expect(out.phase).toBeGreaterThan(0.8);
        jumped = true;
      }
    }
    expect(jumped).toBe(true);
  });
  it('has the back pair and the pedestal pair take turns being quiet', () => {
    let one = 0;
    let both = 0;
    for (let t = 0; t < 72; t += 0.1) {
      const loud = [2, 3].filter((g) => !talkState(g, t).quiet).length;
      if (loud === 1) one += 1;
      if (loud === 2) both += 1;
    }
    expect(one).toBeGreaterThan(400);
    expect(both).toBeLessThan(160);
    expect(talkState(0, 0).quiet || talkState(1, 5).quiet).toBe(false);
    expect(reactionOf(2, 1)).toBe('none');
  });
  it('flies the kicked coin from speaker to listener in a short arc', () => {
    const out = { x: 0, y: 0, z: 0 };
    let n = 0;
    while (reactionOf(0, n) !== 'kick') n += 1;
    const at = (p: number) => {
      const s = newTalkState();
      talkState(0, (n + p) * TALK_TURN, s);
      return kickCoin(s, out) ? { ...out } : null;
    };
    expect(at(0.3)).toBeNull();
    const mid = at(0.775)!;
    expect(mid.y).toBeGreaterThan(1);
    expect(at(0.999)!.y).toBeLessThan(0.7);
  });
  it('pops bubbles in with overshoot and fades them out before the turn ends', () => {
    const e = { scale: 0, alpha: 0 };
    bubbleEnvelope(0.01, e);
    expect(e.alpha).toBe(0);
    let peak = 0;
    for (let p = 0.04; p < 0.3; p += 0.01) {
      bubbleEnvelope(p, e);
      peak = Math.max(peak, e.scale);
    }
    expect(peak).toBeGreaterThan(1.05);
    bubbleEnvelope(0.5, e);
    expect(e.scale).toBe(1);
    expect(e.alpha).toBe(1);
    bubbleEnvelope(0.97, e);
    expect(e.alpha).toBe(0);
  });
});

describe('typing beat', () => {
  it('shows the dots for under 0.6 s, then the real face for the rest of the turn', () => {
    expect(TYPING_S).toBeLessThan(0.6);
    expect(bubbleFaceAt(0, 5)).toBe(BUBBLE_TYPING);
    expect(bubbleFaceAt((TYPING_S - 0.01) / TALK_TURN, 5)).toBe(BUBBLE_TYPING);
    expect(bubbleFaceAt((TYPING_S + 0.01) / TALK_TURN, 5)).toBe(5);
    expect(bubbleFaceAt(0.9, 5)).toBe(5);
  });
  it('rotates every word face through the groups over a minute', () => {
    const seen = new Set<number>();
    for (let t = 0; t < 60; t += TALK_TURN) for (const g of [0, 1, 2, 3]) seen.add(talkState(g, t + 1).bubble);
    for (let f = 0; f < BUBBLE_FACES; f += 1) expect(seen.has(f)).toBe(true);
  });
});
