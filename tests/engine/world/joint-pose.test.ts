import { describe, expect, it } from 'vitest';

import { jointPose, type JointPose } from '../../../src/engine/world/actors/joint-pose';
import { walkPhase } from '../../../src/engine/world/actors/walk-phase';
import type { ActorAction } from '../../../src/engine/world/actors/actor-types';

const ACTIONS: ActorAction[] = [
  'idle', 'walk', 'run', 'jump', 'carry', 'drop', 'cheer', 'wave', 'lean', 'point', 'talk',
];
const CYCLIC: ActorAction[] = ['idle', 'walk', 'run', 'carry', 'cheer', 'wave', 'talk'];

describe('jointPose', () => {
  it('is finite at phase 0, 0.5 and 1 for every action', () => {
    for (const a of ACTIONS) {
      for (const p of [0, 0.5, 1]) {
        for (const v of Object.values(jointPose(a, p))) expect(Number.isFinite(v)).toBe(true);
      }
    }
  });

  it('is deterministic', () => {
    for (const a of ACTIONS) expect(jointPose(a, 0.37)).toEqual(jointPose(a, 0.37));
  });

  it('loops cyclic actions: phase 0 equals phase 1', () => {
    for (const a of CYCLIC) {
      const s = jointPose(a, 0);
      const e = jointPose(a, 1);
      for (const k of Object.keys(s) as (keyof JointPose)[]) expect(e[k]).toBeCloseTo(s[k], 6);
    }
  });

  it('swings walk legs in opposition', () => {
    const p = jointPose('walk', 0.25);
    expect(p.legL).toBeCloseTo(-p.legR);
    expect(Math.abs(p.legL)).toBeGreaterThan(0.1);
  });

  it('carry lifts both arms overhead and still walks', () => {
    const p = jointPose('carry', 0.25);
    expect(p.armL).toBeGreaterThan(2.8);
    expect(p.armR).toBeGreaterThan(2.8);
    expect(Math.abs(p.legL)).toBeGreaterThan(0.1);
  });

  it('jump lift peaks mid-phase', () => {
    const mid = jointPose('jump', 0.5).bodyY;
    expect(mid).toBeGreaterThan(jointPose('jump', 0).bodyY);
    expect(mid).toBeGreaterThan(jointPose('jump', 1).bodyY);
    expect(mid).toBeGreaterThan(jointPose('jump', 0.25).bodyY);
  });

  it('wave raises armR and point extends it forward', () => {
    expect(jointPose('wave', 0.25).armR).toBeGreaterThan(2);
    expect(jointPose('point', 1).armR).toBeCloseTo(1.3);
  });

  it('talk nods the head and gestures with the arms in turn', () => {
    const heads = [0.1, 0.3, 0.6, 0.8].map((p) => jointPose('talk', p).headTilt);
    expect(Math.max(...heads) - Math.min(...heads)).toBeGreaterThan(0.1);
    const a = jointPose('talk', 0.25);
    const b = jointPose('talk', 0.75);
    expect(a.armR - b.armR).toBeGreaterThan(0.5);
    expect(b.armL - a.armL).toBeGreaterThan(0.3);
    expect(jointPose('talk', 0.25).legL).toBe(0);
  });

  it('writes into out and returns it', () => {
    const out = jointPose('idle', 0);
    expect(jointPose('walk', 0.3, out)).toBe(out);
    expect(out).toEqual(jointPose('walk', 0.3));
  });
});

describe('jointPose phase handling and shapes', () => {
  it('wraps cyclic phases, clamps one-shots, survives NaN', () => {
    expect(jointPose('walk', 1.25)).toEqual(jointPose('walk', 0.25));
    expect(jointPose('jump', 1.3)).toEqual(jointPose('jump', 1));
    for (const a of ACTIONS) for (const v of Object.values(jointPose(a, NaN))) expect(Number.isFinite(v)).toBe(true);
  });

  it('run swings harder and leans more than walk', () => {
    const w = jointPose('walk', 0.25);
    const r = jointPose('run', 0.25);
    expect(Math.abs(r.legL)).toBeGreaterThan(Math.abs(w.legL));
    expect(r.bodyTilt).toBeGreaterThan(w.bodyTilt);
  });

  it('jump starts crouched on the ground', () => {
    const j = jointPose('jump', 0);
    expect(j.squash).toBeLessThan(1);
    expect(j.bodyY).toBe(0);
  });

  it('drop lowers the arms from overhead toward the sides', () => {
    expect(jointPose('drop', 0).armL).toBeCloseTo(Math.PI);
    expect(jointPose('drop', 1).armL).toBeCloseTo(0);
  });
});

describe('walkPhase', () => {
  it('maps distance to a cyclic phase', () => {
    expect(walkPhase(0)).toBe(0);
    expect(walkPhase(64 * 0.9)).toBeCloseTo(0);
    expect(walkPhase(64 * 0.9 * 1.25)).toBeCloseTo(0.25);
    expect(walkPhase(-64 * 0.9 * 0.25)).toBeCloseTo(0.75);
  });
});
