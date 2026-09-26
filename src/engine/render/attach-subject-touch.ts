import type { SubjectTouch } from './subject-touch';

function normalised(target: HTMLElement, event: PointerEvent): [number, number] {
  const rect = target.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return [0, 0];
  return [
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -(((event.clientY - rect.top) / rect.height) * 2 - 1),
  ];
}

/** Routes canvas pointer events to subject touch; returns a detach function. */
export function attachSubjectTouch(target: HTMLElement, touch: SubjectTouch): () => void {
  const down = (e: PointerEvent): void => touch.pointerDown(...normalised(target, e));
  const move = (e: PointerEvent): void => touch.pointerMove(...normalised(target, e));
  const up = (): void => touch.pointerUp();
  target.addEventListener('pointerdown', down);
  target.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  return () => {
    target.removeEventListener('pointerdown', down);
    target.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
  };
}
