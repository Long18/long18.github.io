import { describe, expect, it } from 'vitest';

import {
  ACTOR_RADIUS,
  PRESS_PEDESTAL,
  PRESS_ACTORS,
  PRESS_GROUPS,
  PRESS_YAW,
  pressTrioWorld,
} from '../../../../src/engine/world/sets/press-start/press-start-layout';

describe('press-start layout', () => {
  it('keeps the trio on the pedestal close to the origin', () => {
    const slots = [pressTrioWorld(0), pressTrioWorld(1), pressTrioWorld(2)];
    for (const s of slots) {
      expect(Math.hypot(s.x, s.z)).toBeLessThan(PRESS_PEDESTAL.radius * 1.2);
    }
    expect(slots[1].x).toBeCloseTo(0, 5);
  });
  it('stands the trio on the pedestal top, not sunk into it', () => {
    for (const i of [0, 1, 2] as const) expect(pressTrioWorld(i).y).toBeCloseTo(PRESS_PEDESTAL.height / 2, 5);
  });
  it('keeps trio bodies apart so they do not cut into each other', () => {
    const slots = [pressTrioWorld(0), pressTrioWorld(1), pressTrioWorld(2)];
    for (let i = 0; i < slots.length; i += 1) {
      for (let j = i + 1; j < slots.length; j += 1) {
        expect(Math.hypot(slots[i].x - slots[j].x, slots[i].z - slots[j].z)).toBeGreaterThan(1.42);
      }
    }
  });
  it('keeps the crowd outside the pedestal, with pairs close enough to talk', () => {
    for (const a of PRESS_ACTORS.slice(0, 6)) expect(Math.hypot(a.x, a.z)).toBeGreaterThan(PRESS_PEDESTAL.radius * 1.5);
    for (const [i, j] of PRESS_GROUPS.slice(0, 3)) {
      const d = Math.hypot(PRESS_ACTORS[i].x - PRESS_ACTORS[j].x, PRESS_ACTORS[i].z - PRESS_ACTORS[j].z);
      expect(d).toBeGreaterThan(0.85);
      expect(d).toBeLessThan(4);
    }
  });
  it('never overlaps two actors', () => {
    for (let i = 0; i < PRESS_ACTORS.length; i += 1) {
      for (let j = i + 1; j < PRESS_ACTORS.length; j += 1) {
        const a = PRESS_ACTORS[i];
        const b = PRESS_ACTORS[j];
        expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.85);
        // Bounding circles keep a visible gap, except the trio, which the pedestal test already spaces.
        const gap = Math.hypot(a.x - b.x, a.z - b.z) - ACTOR_RADIUS * (a.scale + b.scale);
        expect(gap).toBeGreaterThan(i >= 6 && j >= 6 ? -0.3 : 0.05);
      }
    }
  });
  it('faces crowd partners toward each other', () => {
    expect(PRESS_YAW[0]).toBeGreaterThan(0);
    expect(PRESS_YAW[2]).toBeLessThan(0);
  });
  it('keeps a low-tier pair intact: the flagged order hides only the B pair', () => {
    const hidden = PRESS_ACTORS.filter((a) => a.crowd).filter((_a, i) => (i + 1) % 2 === 0);
    expect(hidden.map((a) => a.id)).toEqual(['crowd-1', 'crowd-3']);
  });
});
