import type { SubjectTouch } from './subject-touch';

const POKE_KEYS = new Set(['Enter', ' ']);

function sceneTouchKey(key: string): boolean {
  return POKE_KEYS.has(key) || key === 'ArrowLeft' || key === 'ArrowRight';
}

/** Keyboard poke/turn on the scene canvas; stops bubble for scene keys only. */
export function attachSubjectKeyboard(target: HTMLElement, touch: SubjectTouch): () => void {
  const onKeyDown = (event: KeyboardEvent): void => {
    if (!sceneTouchKey(event.key)) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      event.stopPropagation();
      touch.turnBy(-1);
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      event.stopPropagation();
      touch.turnBy(1);
      return;
    }
    if (POKE_KEYS.has(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      touch.pokeMain();
    }
  };

  target.addEventListener('keydown', onKeyDown);
  return () => target.removeEventListener('keydown', onKeyDown);
}