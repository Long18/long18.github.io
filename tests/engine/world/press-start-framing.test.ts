import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { pressStartCameraPath } from '../../../src/engine/stages/press-start/press-start-camera';
import {
  assertSubjectFramed,
  freeAreaRect,
  projectSubjectBox,
} from './framing-helpers';

const SUBJECT = new Vector3(0.35, 1.05, 0);
const HALF = new Vector3(2.4, 1.6, 2.1);

const VIEWPORTS = [
  { w: 1440, h: 900 },
  { w: 500, h: 900 },
] as const;

describe('press-start framing', () => {
  for (const { w, h } of VIEWPORTS) {
    it(`keeps the pedestal trio in the free area at ${w}x${h}`, () => {
      const free = freeAreaRect(w, h);
      for (const t of [0, 0.5, 1]) {
        const shot = pressStartCameraPath(t);
        const box = projectSubjectBox(shot, w, h, SUBJECT, HALF);
        expect(() => assertSubjectFramed(box, free)).not.toThrow();
      }
    });
  }
});