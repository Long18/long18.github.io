import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { exploreHandoffShot, HANDOFF_VIEW } from '../../../src/engine/stages/explore/explore-handoff-shot';
import { timelineCameraPath } from '../../../src/engine/stages/timeline/timeline-camera';
import { roadPoint } from '../../../src/engine/world/sets/timeline/timeline-road-curve';
import { assertClear, assertFramed, projectPoints, VIEWPORTS } from './framing-helpers';

const RUNNER_H = 2.4;
const RUNNER_R = 0.7;
// The chase camera hands over to Explore's map from here; before it the runner and the road are the subject.
const CHASE = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75] as const;

const runnerPoints = (t: number): Vector3[] => {
  const p = roadPoint(t);
  const out: Vector3[] = [];
  for (const dx of [-RUNNER_R, RUNNER_R]) for (const y of [0, RUNNER_H]) for (const dz of [-RUNNER_R, RUNNER_R]) {
    out.push(new Vector3(p.x + dx, p.y + y, p.z + dz));
  }
  return out;
};

const roadPoints = (t: number): Vector3[] =>
  [t - 0.06, t, t + 0.06].map((u) => {
    const p = roadPoint(Math.min(1, Math.max(0, u)));
    return new Vector3(p.x, p.y + 0.2, p.z);
  });

describe('timeline framing (Q9, Q10, Q11, design 16)', () => {
  for (const { w, h } of VIEWPORTS) {
    it(`centres the runner and keeps the road in the free area at ${w}x${h}`, () => {
      for (const t of CHASE) {
        const shot = timelineCameraPath(t);
        assertFramed(projectPoints(shot, w, h, runnerPoints(t)), 'timeline', t, w, h);
        const road = projectPoints(shot, w, h, roadPoints(t));
        assertClear(road, 'timeline', t, w, h, `road t=${t}`);
        expect(road.minX).toBeGreaterThanOrEqual(0);
        expect(road.maxX).toBeLessThanOrEqual(w);
      }
    });
  }

  it("ends on Explore's opening view", () => {
    const end = timelineCameraPath(1);
    const open = exploreHandoffShot(HANDOFF_VIEW, { position: [0, 0, 0], target: [0, 0, 0], fov: 35 });
    expect(end).toEqual(open);
  });
});
