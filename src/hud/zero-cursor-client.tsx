import { createRoot } from 'react-dom/client';

import { ZeroCursor } from './zero-cursor';

/** Mounts the hand cursor in its own root on `body`, above every portal and dialog. */
export function mountZeroCursorClient(): () => void {
  if (typeof document === 'undefined') return () => {};

  const container = document.createElement('div');
  container.id = 'zero-cursor-root';
  container.setAttribute('data-zero-cursor-root', '');
  container.style.position = 'fixed';
  container.style.inset = '0';
  container.style.zIndex = '999999';
  container.style.pointerEvents = 'none';
  document.body.appendChild(container);

  const root = createRoot(container);
  root.render(<ZeroCursor />);

  return () => {
    root.unmount();
    container.remove();
  };
}
