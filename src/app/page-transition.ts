import type { SnapshotLocale } from '../content/snapshot/resolve-i18n';

type Transition = { finished: Promise<unknown>; ready?: Promise<unknown>; updateCallbackDone?: Promise<unknown> };
type TransitionDoc = { startViewTransition?: (update: () => void | Promise<void>) => Transition };

/** The locale's route for a site path such as `/projects/`. */
export function pagePath(locale: SnapshotLocale, path: string): string {
  return `${locale === 'vi' ? '/vi' : ''}${path}`;
}

/** Runs a page change inside a View Transition; the cover (if any) is the shared element that flies to the hero. */
export function runTransition(
  update: () => void | Promise<void>,
  doc: TransitionDoc,
  reduced: boolean,
  cover?: HTMLElement | null,
): void {
  if (reduced || !doc.startViewTransition) {
    void update();
    return;
  }
  cover?.style.setProperty('view-transition-name', 'project-cover');
  const clear = () => cover?.style.removeProperty('view-transition-name');
  // The new state must not carry the cover's name: when the page is reused (next project) the same element is still there.
  const transition = doc.startViewTransition(async () => {
    await update();
    cover?.style.removeProperty('view-transition-name');
  });
  // A skipped or timed-out transition rejects these; the page change itself already happened.
  transition.ready?.catch(() => {});
  transition.updateCallbackDone?.catch(() => {});
  transition.finished.then(clear, clear);
}
