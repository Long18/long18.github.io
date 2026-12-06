import type { ReactElement } from 'react';

import type { ActorLayout, ActorPose } from '@long18/engine-world/actors/actor-types';
import type { CameraShot } from '@long18/engine-world/camera-shot';
import type { StageContext } from './stage-context';

export type { StageContext } from './stage-context';

/** CSS custom properties a stage writes on its root, e.g. `--t`. */
export type StageVars = Record<`--${string}`, number>;

/** A stage is a React component plus pure functions of progress; CSS does the drawing. */
export type StageView = {
  id: string;
  Component: (props: { ctx: StageContext }) => ReactElement;
  /** Pure; `vars(1)` is the end state. */
  vars: (t: number) => StageVars;
  /** Pure; merged over `vars` while the gate is held. */
  hold?: (p: number) => StageVars;
  /** Counters; null when idle. The host does not reset what `update` wrote, so `vars` must cover those keys. */
  update?: (dt: number) => StageVars | null;
  /** Pure; actors for progress `t` and seconds `time` (0 under reduced motion; drives idle and wave cycles) and gate hold progress `hold` (0 or omitted when not held), placed from `data-actor-anchor` rects (read per show, resize, locale change and font load, never per frame). Returns one array it mutates in place. */
  cast?: (t: number, layout: ActorLayout, time: number, hold?: number, speed?: number) => readonly ActorPose[];
  /** Pure; perspective camera for scroll progress `t`; omitted stages use the default path for their id. */
  cameraPath?: (t: number) => CameraShot;
};
