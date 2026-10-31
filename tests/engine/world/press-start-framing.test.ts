import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { FILM_PERIOD, filmKeys, filmViewFor, holdShot, pressStartFilm } from '../../../src/engine/world/sets/press-start/press-start-film';
import { PRESS_ACTORS, PRESS_GROUPS } from '../../../src/engine/world/sets/press-start/press-start-layout';
import { assertFramed, assertWhole, PROGRESS, projectPoints, projectSubjectBox, VIEWPORTS, worldBox } from './framing-helpers';

// Pedestal, trio and the crowd arc around it.
const { centre, half } = worldBox([-2.5, 0, -4.8], [2.5, 2.4, 1.3]);

describe('press-start framing (Q10, Q11, design 16)', () => {
  for (const { w, h } of VIEWPORTS) {
    it(`keeps the pedestal trio and crowd in the free area at ${w}x${h}`, () => {
      for (const t of PROGRESS) {
        assertFramed(projectSubjectBox(filmKeys(filmViewFor(w / h))[0]!.shot, w, h, centre, half), 'press-start', t, w, h);
      }
    });
  }
});

// The gate film (design 16, owner 2026-11-25): every keyframe keeps the trio and the focus pair, with their bubbles, whole and clear of the HUD.
const BUBBLE_HEADROOM = 1.5;
const BUBBLE_HALF_WIDTH = 0.85;
const actorPoints = (indices: readonly number[]) =>
  indices.flatMap((i) => {
    const a = PRESS_ACTORS[i]!;
    const top = a.y + a.scale * 2 + BUBBLE_HEADROOM;
    return [-BUBBLE_HALF_WIDTH, BUBBLE_HALF_WIDTH].flatMap((dx) =>
      [0, top].flatMap((y) => [-0.4, 0.4].map((dz) => new Vector3(a.x + dx, y, a.z + dz))),
    );
  });
/** The pedestal's rim, which the portrait name must stay clear of. */
const pedestal = [-1.5, 1.5].flatMap((x) => [-1.5, 1.5].map((z) => new Vector3(x, 0, z)));
/** Where the narrow layout puts the name and role (press-start.css: bottom 12svh + 5.5rem). */
/** Top of the hold pill (press-start.css: bottom 12svh, about 52 px tall) at 1440x900. */
const PILL_TOP = 735;
const NAME_500 = { left: 80, right: 420, top: 632, bottom: 710 };

describe('press-start film keyframes', () => {
  const all = PRESS_ACTORS.map((_a, i) => i);
  for (const { w, h } of VIEWPORTS) {
    const view = filmViewFor(w / h);
    for (const key of filmKeys(view)) {
      it(`keeps the trio and its focus pair whole at ${w}x${h}, t=${key.t}s`, () => {
        const who = key.focus < 0 ? all : [6, 7, 8, ...PRESS_GROUPS[key.focus]!];
        assertWhole(projectPoints(key.shot, w, h, actorPoints(who)), 'press-start', 0, w, h);
      });
    }
    it(`keeps the whole set whole while the hold runs at ${w}x${h}`, () => {
      assertWhole(projectPoints(holdShot(view), w, h, actorPoints(all)), 'press-start', 0, w, h);
    });
    it(`keeps the pedestal off the ${w < 768 ? 'name' : 'hold pill'} on every keyframe at ${w}x${h}`, () => {
      for (const shot of [...filmKeys(view).map((k) => k.shot), holdShot(view)]) {
        expect(projectPoints(shot, w, h, pedestal).maxY).toBeLessThan(w < 768 ? NAME_500.top : PILL_TOP);
      }
    });
  }

  it('pushes in harder on landscape than on portrait', () => {
    const near = (aspect: number) => filmKeys(filmViewFor(aspect))[1]!.shot.fov;
    expect(near(1.6)).toBeLessThan(near(0.55) - 5);
  });

  it('loops without a cut and never leaves the wide pose under reduced motion', () => {
    const view = filmViewFor(1.6);
    const keys = filmKeys(view);
    expect(keys[0]!.shot).toEqual(keys[keys.length - 1]!.shot);
    expect(keys[keys.length - 1]!.t).toBe(FILM_PERIOD);
    expect(pressStartFilm(7.3, 0, true, view).position).toEqual(keys[0]!.shot.position);
  });

  it('moves smoothly: no step between frames larger than 0.12 world units on the loop', () => {
    for (const aspect of [0.55, 1.6]) {
      const view = filmViewFor(aspect);
      let prev = [...pressStartFilm(0, 0, false, view).position];
      for (let time = 1 / 60; time <= FILM_PERIOD * 1.02; time += 1 / 60) {
        const p = pressStartFilm(time, 0, false, view).position;
        expect(Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2])).toBeLessThan(0.12);
        prev = [...p];
      }
    }
  });

  it('eases to the hold shot as the hold completes', () => {
    const view = filmViewFor(1.6);
    expect(pressStartFilm(3, 1, false, view).position).toEqual(holdShot(view).position);
    expect(pressStartFilm(3, 0, false, view).position).not.toEqual(holdShot(view).position);
  });
});
