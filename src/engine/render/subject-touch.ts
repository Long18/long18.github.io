import type { Object3D, PerspectiveCamera } from 'three';

import { createPickSubject } from '../input/pick-subject';
import { SUBJECT_TOUCH_CONFIG } from './subject-touch-config';
import {
  dragSubjectYaw,
  isClickNotDrag,
  resetSubjectYaw,
  stepSubjectYaw,
  type SubjectYawState,
} from './subject-touch-yaw';

export type SubjectTouchableView = {
  pickables?: () => Object3D[];
  poke?: (id: string) => void;
};

export type SubjectTouch = {
  bindView: (view: SubjectTouchableView | undefined, reducedMotion: boolean) => void;
  pointerDown: (x: number, y: number) => void;
  pointerMove: (x: number, y: number) => void;
  pointerUp: () => void;
  pokeMain: () => void;
  turnBy: (step: number) => void;
  frame: (dt: number, camera: PerspectiveCamera) => void;
  dispose: () => void;
};

type LiftRest = { scale: number; y: number };

function restLift(object: Object3D): LiftRest {
  const saved = object.userData.touchLiftRest as LiftRest | undefined;
  if (saved) return saved;
  const rest = { scale: object.scale.x, y: object.position.y };
  object.userData.touchLiftRest = rest;
  return rest;
}

function readPickId(object: Object3D): string {
  const fromData = object.userData.pickId;
  if (typeof fromData === 'string' && fromData.length > 0) return fromData;
  return object.name;
}

function applyHoverLift(object: Object3D | null, hover: boolean): void {
  if (!object) return;
  const rest = restLift(object);
  const lift = hover ? SUBJECT_TOUCH_CONFIG.hoverLiftScale : 1;
  const y = hover ? SUBJECT_TOUCH_CONFIG.hoverLiftY : 0;
  object.scale.setScalar(rest.scale * lift);
  object.position.y = rest.y + y;
}

export function createSubjectTouch(): SubjectTouch {
  const picker = createPickSubject();
  let view: SubjectTouchableView | undefined;
  let reducedMotion = false;
  let hoverId: string | null = null;
  let hoverObject: Object3D | null = null;
  let dragObject: Object3D | null = null;
  let dragId: string | null = null;
  let dragging = false;
  let downX = 0;
  let downY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let prevX = 0;
  const yawState: SubjectYawState = { offset: 0, velocity: 0 };

  const pickables = (): Object3D[] => view?.pickables?.() ?? [];

  const mainPickable = (): { object: Object3D; id: string } | null => {
    const first = pickables()[0];
    if (!first) return null;
    const id = readPickId(first);
    if (!id) return null;
    return { object: first, id };
  };

  const armMainYaw = (object: Object3D, id: string): void => {
    dragObject = object;
    dragId = id;
    dragging = false;
    object.userData.touchBaseYaw = object.rotation.y;
    resetSubjectYaw(yawState);
  };

  const hitAt = (camera: PerspectiveCamera) =>
    picker.pick(camera, pointerX, pointerY, pickables());

  return {
    bindView(next, motion) {
      view = next;
      reducedMotion = motion;
      hoverId = null;
      hoverObject = null;
      dragObject = null;
      dragId = null;
      dragging = false;
      resetSubjectYaw(yawState);
    },

    pointerDown(x, y) {
      downX = x;
      downY = y;
      pointerX = x;
      pointerY = y;
      prevX = x;
      dragging = true;
      dragObject = hoverObject;
      dragId = hoverId;
      resetSubjectYaw(yawState);
      if (dragObject) {
        dragObject.userData.touchBaseYaw = dragObject.rotation.y;
      }
    },

    pointerMove(x, y) {
      const dx = x - prevX;
      prevX = x;
      pointerX = x;
      pointerY = y;
      if (dragging && dragObject) {
        dragSubjectYaw(yawState, dx, reducedMotion);
        dragObject.rotation.y = (dragObject.userData.touchBaseYaw as number) + yawState.offset;
      }
    },

    pointerUp() {
      if (
        dragging &&
        dragId &&
        isClickNotDrag(downX, downY, pointerX, pointerY) &&
        view?.poke
      ) {
        view.poke(dragId);
      }
      dragging = false;
      if (dragObject) {
        dragObject.userData.touchBaseYaw =
          (dragObject.userData.touchBaseYaw as number | undefined) ?? dragObject.rotation.y;
      }
    },

    pokeMain() {
      const main = mainPickable();
      if (!main?.id || !view?.poke) return;
      view.poke(main.id);
    },

    turnBy(step) {
      if (step === 0) return;
      const main = mainPickable();
      if (!main) return;
      if (dragObject !== main.object) armMainYaw(main.object, main.id);
      const delta = step * SUBJECT_TOUCH_CONFIG.keyboardYawStepNormalized;
      dragSubjectYaw(yawState, delta, reducedMotion);
      dragObject!.rotation.y = (dragObject!.userData.touchBaseYaw as number) + yawState.offset;
    },

    frame(dt, camera) {
      const hit = hitAt(camera);
      const nextId = hit?.id ?? null;
      const nextObject = hit?.object ?? null;
      if (nextId !== hoverId) {
        if (hoverObject && hoverObject !== dragObject) applyHoverLift(hoverObject, false);
        hoverId = nextId;
        hoverObject = nextObject;
        if (hoverObject && hoverObject !== dragObject) applyHoverLift(hoverObject, true);
      }

      if (!dragging && dragObject) {
        stepSubjectYaw(yawState, dt, false, reducedMotion);
        dragObject.rotation.y = (dragObject.userData.touchBaseYaw as number) + yawState.offset;
        if (!reducedMotion && Math.abs(yawState.offset) < 1e-4 && Math.abs(yawState.velocity) < 1e-4) {
          dragObject = null;
          dragId = null;
        }
      }

      if (!dragging && !dragObject) {
        const live = hitAt(camera);
        if (live?.object && live.object !== hoverObject) {
          if (hoverObject) applyHoverLift(hoverObject, false);
          hoverObject = live.object;
          hoverId = live.id;
          applyHoverLift(hoverObject, true);
        }
      }
    },

    dispose() {
      if (hoverObject) applyHoverLift(hoverObject, false);
      view = undefined;
      hoverObject = null;
      dragObject = null;
    },
  };
}