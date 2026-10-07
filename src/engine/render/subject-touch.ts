import type { Object3D, PerspectiveCamera } from 'three';

import { createPickSubject } from '../input/pick-subject';
import { SUBJECT_TOUCH_CONFIG } from './subject-touch-config';
import {
  applyHoverLift,
  applySubjectYaw,
  releaseTouchVisuals,
} from './subject-touch-visual';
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

function readPickId(object: Object3D): string {
  const fromData = object.userData.pickId;
  if (typeof fromData === 'string' && fromData.length > 0) return fromData;
  return object.name;
}

export function createSubjectTouch(): SubjectTouch {
  const picker = createPickSubject();
  let view: SubjectTouchableView | undefined;
  let reducedMotion = false;
  let hoverId: string | null = null;
  let hoverObject: Object3D | null = null;
  let liftObject: Object3D | null = null;
  let dragObject: Object3D | null = null;
  let dragId: string | null = null;
  let dragging = false;
  let downX = 0;
  let downY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let prevX = 0;
  let lastCamera: PerspectiveCamera | null = null;
  const yawState: SubjectYawState = { offset: 0, velocity: 0 };

  const pickables = (): Object3D[] => view?.pickables?.() ?? [];

  const mainPickable = (): { object: Object3D; id: string } | null => {
    const first = pickables()[0];
    if (!first) return null;
    const id = readPickId(first);
    if (!id) return null;
    return { object: first, id };
  };

  const setLiftTarget = (next: Object3D | null): void => {
    if (liftObject === next) return;
    if (liftObject && liftObject !== dragObject) applyHoverLift(liftObject, false);
    liftObject = next;
    if (liftObject && liftObject !== dragObject) applyHoverLift(liftObject, true);
  };

  const armMainYaw = (object: Object3D, id: string): void => {
    dragObject = object;
    dragId = id;
    dragging = false;
    resetSubjectYaw(yawState);
    applySubjectYaw(object, yawState);
  };

  const hitAt = (camera: PerspectiveCamera, x: number, y: number) =>
    picker.pick(camera, x, y, pickables());

  const endPointer = (): void => {
    if (
      dragging &&
      dragId &&
      isClickNotDrag(downX, downY, pointerX, pointerY) &&
      view?.poke
    ) {
      view.poke(dragId);
    }
  };

  return {
    bindView(next, motion) {
      releaseTouchVisuals(liftObject, dragObject, yawState);
      view = next;
      reducedMotion = motion;
      hoverId = null;
      hoverObject = null;
      liftObject = null;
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
      resetSubjectYaw(yawState);
      const camera = lastCamera;
      const hit = camera ? hitAt(camera, x, y) : null;
      dragObject = hit?.object ?? null;
      dragId = hit?.id ?? null;
      if (dragObject) applySubjectYaw(dragObject, yawState);
    },

    pointerMove(x, y) {
      const dx = x - prevX;
      prevX = x;
      pointerX = x;
      pointerY = y;
      if (dragging && dragObject) {
        dragSubjectYaw(yawState, dx, reducedMotion);
        applySubjectYaw(dragObject, yawState);
      }
    },

    pointerUp() {
      endPointer();
      dragging = false;
      if (reducedMotion) {
        if (dragObject) {
          resetSubjectYaw(yawState);
          applySubjectYaw(dragObject, yawState);
        }
        dragObject = null;
        dragId = null;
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
      applySubjectYaw(dragObject!, yawState);
    },

    frame(dt, camera) {
      lastCamera = camera;
      const hit = hitAt(camera, pointerX, pointerY);
      const nextId = hit?.id ?? null;
      const nextObject = hit?.object ?? null;
      if (nextId !== hoverId) {
        hoverId = nextId;
        hoverObject = nextObject;
        if (!dragging) setLiftTarget(hoverObject);
      }

      if (!dragging && dragObject) {
        stepSubjectYaw(yawState, dt, false, reducedMotion);
        applySubjectYaw(dragObject, yawState);
        if (!reducedMotion && Math.abs(yawState.offset) < 1e-4 && Math.abs(yawState.velocity) < 1e-4) {
          dragObject = null;
          dragId = null;
        }
      }
    },

    dispose() {
      releaseTouchVisuals(liftObject, dragObject, yawState);
      view = undefined;
      hoverObject = null;
      liftObject = null;
      dragObject = null;
    },
  };
}