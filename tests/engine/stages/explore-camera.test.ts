import { describe, expect, it } from 'vitest';

import { timelineCameraPath } from '../../../src/engine/stages/timeline/timeline-camera';
import { exploreCameraShot } from '../../../src/engine/stages/explore/explore-camera';
import { exploreHandoffShot, HANDOFF_VIEW } from '../../../src/engine/stages/explore/explore-handoff-shot';
import { START_ZOOM } from '../../../src/engine/stages/explore/explore-marker-spot';
import type { Pan } from '../../../src/engine/stages/explore/explore-pan';

const pan = (over: Partial<Pan> = {}): Pan => ({ x: 0, y: 0, zoom: 1, vx: 0, vy: 0, ...over });
const shot = {
  position: [0, 0, 0] as [number, number, number],
  target: [0, 0, 0] as [number, number, number],
  fov: 0,
};

describe('exploreCameraShot', () => {
  it('tilts above the map centre at rest', () => {
    const s = exploreCameraShot(pan(), { w: 1000, h: 800 }, shot);
    expect(s.fov).toBe(35);
    expect(s.position[1]).toBeGreaterThan(0);
    expect(s.position[2]).toBeGreaterThan(s.target[2]!);
    expect(s.target[1]).toBe(0);
  });

  it('shifts the target when pan moves', () => {
    const a = exploreCameraShot(pan(), { w: 1000, h: 800 }, {
      position: [0, 0, 0],
      target: [0, 0, 0],
      fov: 35,
    });
    const b = exploreCameraShot(pan({ x: 100 }), { w: 1000, h: 800 }, {
      position: [0, 0, 0],
      target: [0, 0, 0],
      fov: 35,
    });
    expect(b.target[0]).not.toBeCloseTo(a.target[0]!);
  });

  it('matches Timeline end to Explore entry (Q9)', () => {
    const open = exploreHandoffShot(HANDOFF_VIEW, shot);
    const end = timelineCameraPath(1);
    const entry = exploreCameraShot({ ...pan(), zoom: START_ZOOM }, HANDOFF_VIEW, {
      position: [0, 0, 0],
      target: [0, 0, 0],
      fov: 0,
    });
    for (let i = 0; i < 3; i += 1) {
      expect(end.position[i]).toBeCloseTo(open.position[i]!, 3);
      expect(end.target[i]).toBeCloseTo(open.target[i]!, 3);
      expect(entry.position[i]).toBeCloseTo(open.position[i]!, 3);
      expect(entry.target[i]).toBeCloseTo(open.target[i]!, 3);
    }
    expect(end.fov).toBeCloseTo(open.fov);
  });
});