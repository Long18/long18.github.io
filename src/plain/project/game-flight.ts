type Transition = { finished: Promise<unknown>; ready?: Promise<unknown>; updateCallbackDone?: Promise<unknown> };
type TransitionDoc = { startViewTransition?: (update: () => void) => Transition };

const NAME = 'game-stage';

/**
 * Hands the name `game-stage` from one element to another inside a View Transition, so the game frame grows out
 * of the project hero on open and shrinks back into it on close. Without the API, or with reduced motion, it only
 * runs the update.
 */
export function flyGame(
  from: HTMLElement | null,
  to: () => HTMLElement | null,
  update: () => void,
  reduced: boolean,
  doc: TransitionDoc = document as TransitionDoc,
): void {
  if (reduced || !from || !doc.startViewTransition) {
    update();
    return;
  }
  from.style.setProperty('view-transition-name', NAME);
  const transition = doc.startViewTransition(() => {
    update();
    from.style.removeProperty('view-transition-name');
    to()?.style.setProperty('view-transition-name', NAME);
  });
  const clear = () => to()?.style.removeProperty('view-transition-name');
  // A skipped transition rejects these; the update itself already ran.
  transition.ready?.catch(() => {});
  transition.updateCallbackDone?.catch(() => {});
  transition.finished.then(clear, clear);
}
