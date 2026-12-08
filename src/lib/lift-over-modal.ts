/**
 * Keeps a body-level layer (the hand cursor, the consent banner) above and usable over modal dialogs.
 * `showModal()` puts the dialog in the top layer, which no z-index can beat, and makes the rest of the
 * page inert; so while a modal is open the layer is moved inside the topmost one, and back to `body` after.
 */
export function liftOverModal(layer: HTMLElement): () => void {
  const place = () => {
    const modals = [...document.querySelectorAll('dialog[open]')].filter((dialog) => dialog.matches(':modal'));
    const host = modals.at(-1) ?? document.body;
    if (layer.parentNode === host) return;
    host.appendChild(layer);
    // Also hear `close` on the dialog itself: it still reaches a dialog React already took out of the page.
    // Not `once`: a close-and-reopen (StrictMode effects) would spend it before the real close.
    if (host !== document.body) host.addEventListener('close', place);
  };
  const observer = new MutationObserver(place);
  observer.observe(document.body, { subtree: true, attributeFilter: ['open'] });
  place();
  return () => observer.disconnect();
}
