import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { liftOverModal } from '../../src/lib/lift-over-modal';

const flush = () => new Promise((resolve) => setTimeout(resolve));

describe('liftOverModal', () => {
  beforeEach(() => {
    // jsdom has no top layer: treat every open dialog as modal.
    const matches = Element.prototype.matches;
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector: string) {
      return selector === ':modal' ? this.hasAttribute('open') : matches.call(this, selector);
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('moves the layer into the open modal and back to body when it closes', async () => {
    const layer = document.body.appendChild(document.createElement('div'));
    const dialog = document.body.appendChild(document.createElement('dialog'));
    const stop = liftOverModal(layer);

    dialog.setAttribute('open', '');
    await flush();
    expect(layer.parentNode).toBe(dialog);

    dialog.removeAttribute('open');
    await flush();
    expect(layer.parentNode).toBe(document.body);
    stop();
  });

  it('returns to body when the dialog is closed and removed together', async () => {
    const layer = document.body.appendChild(document.createElement('div'));
    const dialog = document.body.appendChild(document.createElement('dialog'));
    const stop = liftOverModal(layer);
    dialog.setAttribute('open', '');
    await flush();
    // StrictMode runs the open effect twice: an early close, then open again.
    dialog.dispatchEvent(new Event('close'));
    await flush();
    expect(layer.parentNode).toBe(dialog);

    dialog.remove();
    dialog.removeAttribute('open');
    dialog.dispatchEvent(new Event('close'));
    expect(layer.parentNode).toBe(document.body);
    stop();
  });
});
