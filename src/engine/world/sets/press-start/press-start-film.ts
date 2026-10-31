import { cameraAt, type CameraKey } from '../../camera-path';
import type { CameraShot } from '../../camera-shot';

type V3 = [number, number, number];

/** Seconds of one loop of the gate film. */
export const FILM_PERIOD = 18;

const AIM: V3 = [0, 1, -1.4];

/** Frame-dependent knobs: `zoom` 0 (portrait) .. 1 (landscape) widens the push-ins, `lift` raises the subject on portrait screens where the name sits under it. */
export type FilmView = { zoom: number; lift: number };

const clamp01 = (u: number) => Math.min(1, Math.max(0, u));
const q = (u: number) => Math.round(u * 20) / 20;

/** View knobs for a viewport aspect (width / height); quantised so the key tables are reused. */
export const filmViewFor = (aspect: number): FilmView => ({
  zoom: q(clamp01((aspect - 0.7) / 0.7)),
  lift: q(clamp01((1 - aspect) / 0.4)),
});

const LIFT = 0.9;
/** Portrait screens see less sideways, so every shot widens its fov by up to this many degrees. */
const PORTRAIT_FOV = 17;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

const wide = (v: FilmView): CameraShot => ({
  position: [-1.1, 9.5 - LIFT * v.lift, 13.7],
  target: [AIM[0], AIM[1] - LIFT * v.lift, AIM[2]],
  fov: 38 + PORTRAIT_FOV * v.lift,
});

/** The wide shot turned about the vertical axis through the aim point. */
const orbit = (shot: CameraShot, yaw: number): CameraShot => {
  const rx = shot.position[0] - AIM[0];
  const rz = shot.position[2] - AIM[2];
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return { position: [AIM[0] + rx * c + rz * s, shot.position[1], AIM[2] - rx * s + rz * c], target: shot.target, fov: shot.fov };
};

/** `focus` is the conversation group (index into PRESS_GROUPS) the shot leans toward; -1 = the whole set. */
export type FilmKey = CameraKey & { readonly focus: number };

/** In on one pair, still holding the trio. Portrait only has room for about 1.25x; landscape pushes in much harder. */
const zoom = (side: 1 | -1, push: number, v: FilmView): CameraShot => {
  const z = v.zoom;
  const dy = LIFT * v.lift;
  return {
    position: [
      side * lerp(1.5 + push * 0.1, 1.3 + push * 0.5, z) - 0.1,
      lerp(8.9 - push * 0.3, 7.6 - push * 0.4, z) - dy,
      lerp(12.6 - push * 0.3, 11.6 - push * 0.7, z),
    ],
    target: [side * lerp(0.5, 0.65, z), lerp(1.1, 0.6, z) - dy, -1.5],
    fov: lerp(37 + PORTRAIT_FOV * v.lift, 33, z),
  };
};

const tables = new WeakMap<FilmView, readonly FilmKey[]>();

/** Wide, in on pair A, wide, a slow orbit, in on pair B, back to wide (keys 0 and 18 match so the loop has no cut). */
export function filmKeys(v: FilmView): readonly FilmKey[] {
  let keys = tables.get(v);
  if (!keys) {
    const w = wide(v);
    keys = [
      { t: 0, focus: -1, shot: w },
      { t: 2.2, focus: 0, shot: zoom(-1, 0, v) },
      { t: 5, focus: 0, shot: zoom(-1, 1, v) },
      { t: 7.4, focus: -1, shot: w },
      { t: 9.4, focus: -1, shot: orbit(w, 0.12) },
      { t: 12, focus: -1, shot: orbit(w, -0.12) },
      { t: 14.2, focus: 1, shot: zoom(1, 0, v) },
      { t: 16.4, focus: 1, shot: zoom(1, 1, v) },
      { t: FILM_PERIOD, focus: -1, shot: w },
    ];
    tables.set(v, keys);
  }
  return keys;
}

/** What the camera settles on while the hold runs: a touch closer, square on, the whole set in view. */
const holds = new WeakMap<FilmView, CameraShot>();
export const holdShot = (v: FilmView): CameraShot => {
  let h = holds.get(v);
  if (!h) {
    h = { position: [0, 9 - LIFT * v.lift, 13 + 1.3 * v.lift], target: [0, 1 - LIFT * v.lift, -1.3], fov: 37 + PORTRAIT_FOV * v.lift };
    holds.set(v, h);
  }
  return h;
};

const shot: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 38 };
const smooth = (u: number) => u * u * (3 - 2 * u);

/** Camera at `time` seconds into the film; the hold (0..1) eases it to the hold shot. Reduced motion stays on the wide shot. Writes into one shared shot. */
export function pressStartFilm(time: number, hold: number, reduced: boolean, view: FilmView): CameraShot {
  const t = reduced ? 0 : ((time % FILM_PERIOD) + FILM_PERIOD) % FILM_PERIOD;
  cameraAt(filmKeys(view), t, shot);
  const k = reduced ? 0 : smooth(Math.min(1, Math.max(0, hold * 2)));
  if (k > 0) {
    const HOLD_SHOT = holdShot(view);
    for (let i = 0; i < 3; i += 1) {
      shot.position[i] += (HOLD_SHOT.position[i] - shot.position[i]) * k;
      shot.target[i] += (HOLD_SHOT.target[i] - shot.target[i]) * k;
    }
    shot.fov += (HOLD_SHOT.fov - shot.fov) * k;
  }
  return shot;
}

const live: CameraShot = { position: [-1.1, 9.5, 13.7], target: [0, 1, -1.4], fov: 38 };

/** Written from the set's update so the stage's cameraPath (which only gets scroll progress) can follow the film. */
let liveAspect = 1.6;
let liveView = filmViewFor(liveAspect);
export function syncPressStartFilm(time: number, hold: number, reduced: boolean, aspect = 1.6) {
  if (aspect !== liveAspect) {
    liveAspect = aspect;
    liveView = filmViewFor(aspect);
  }
  const s = pressStartFilm(time, hold, reduced, liveView);
  live.position[0] = s.position[0];
  live.position[1] = s.position[1];
  live.position[2] = s.position[2];
  live.target[0] = s.target[0];
  live.target[1] = s.target[1];
  live.target[2] = s.target[2];
  live.fov = s.fov;
}

export const pressStartLiveShot = (): CameraShot => live;
