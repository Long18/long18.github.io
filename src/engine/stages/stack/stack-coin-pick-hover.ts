import type { PerspectiveCamera } from 'three';

import { createPickSubject } from '../../input/pick-subject';

import { emitStackHover } from './stack-hover-events';

function canvasTarget(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  return document.querySelector('canvas[role="application"]');
}

function pointerFromCanvas(canvas: HTMLElement, clientX: number, clientY: number): [number, number] {
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return [0, 0];
  return [
    ((clientX - rect.left) / rect.width) * 2 - 1,
    -(((clientY - rect.top) / rect.height) * 2 - 1),
  ];
}

export type StackCoinPickHover = {
  sync: (camera: PerspectiveCamera) => void;
  dispose: () => void;
};

export function installStackCoinPickHover(
  pickables: () => import('three').Object3D[],
): StackCoinPickHover {
  const picker = createPickSubject();
  let lastId: string | null = null;
  let lastX = 0;
  let lastY = 0;
  let hasPointer = false;
  const canvas = canvasTarget();

  const onMove = (event: PointerEvent): void => {
    if (!canvas) return;
    [lastX, lastY] = pointerFromCanvas(canvas, event.clientX, event.clientY);
    hasPointer = true;
  };

  const onLeave = (): void => {
    hasPointer = false;
    if (lastId !== null) {
      lastId = null;
      emitStackHover(null);
    }
  };

  canvas?.addEventListener('pointermove', onMove);
  canvas?.addEventListener('pointerleave', onLeave);

  return {
    sync(camera) {
      if (!hasPointer) return;
      const hit = picker.pick(camera, lastX, lastY, pickables());
      const pickId = hit?.id ?? null;
      const skillId = pickId?.startsWith('coin-') ? pickId.slice('coin-'.length) : null;
      if (skillId === lastId) return;
      lastId = skillId;
      emitStackHover(skillId);
    },
    dispose() {
      canvas?.removeEventListener('pointermove', onMove);
      canvas?.removeEventListener('pointerleave', onLeave);
      if (lastId !== null) emitStackHover(null);
      lastId = null;
      hasPointer = false;
    },
  };
}