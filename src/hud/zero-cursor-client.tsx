import { createRoot } from 'react-dom/client'
import { useEffect, useRef } from 'react';

/* Zero's hand cursor: a 3x2 atlas (arrow, pointer, grab / grabbed, text, move), drawn at 56 px, hot spot at its top-left. */
const CELLS = { arrow: [0, 0], pointer: [1, 0], grab: [2, 0], grabbed: [0, 1], text: [1, 1] } as const;
type CursorState = keyof typeof CELLS;
const INTERACTIVE = 'a, button, [role="button"], summary, label, select, .ruler__jump';

function stateAt(el: Element | null, down: boolean): CursorState {
  if (!el) return 'arrow';
  if (el.closest('input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]')) return 'text';
  if (el.closest(INTERACTIVE)) return 'pointer';
  // the frost gate is drawn by grabbing and dragging
  if (el.closest('.zgate')) return down ? 'grabbed' : 'grab';
  return 'arrow';
}

function ZeroCursorInner() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches) return;
    const root = document.documentElement;
    root.classList.add('zero-cursor');
    let down = false;
    let shown: CursorState | null = null;
    const paint = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      el.style.opacity = '1';
      const next = stateAt(document.elementFromPoint(e.clientX, e.clientY), down);
      if (next !== shown) {
        shown = next;
        const [c, r] = CELLS[next];
        el.style.backgroundPosition = `${-c * 56}px ${-r * 56}px`;
      }
    };
    const onDown = (e: PointerEvent) => {
      down = true;
      paint(e);
    };
    const onUp = (e: PointerEvent) => {
      down = false;
      paint(e);
    };
    const onLeave = () => {
      el.style.opacity = '0';
    };
    window.addEventListener('pointermove', paint);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('pointerleave', onLeave);
    return () => {
      root.classList.remove('zero-cursor');
      window.removeEventListener('pointermove', paint);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);
  return <div ref={ref} className="zcursor" aria-hidden="true" />;
}

let cursorRoot: ReturnType<typeof createRoot> | null = null;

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

  cursorRoot = createRoot(container);
  cursorRoot.render(<ZeroCursorInner />);

  return () => {
    cursorRoot?.unmount();
    cursorRoot = null;
    container.remove();
  };
}

export function unmountZeroCursorClient(): void {
  cursorRoot?.unmount();
  cursorRoot = null;
  const container = document.getElementById('zero-cursor-root');
  container?.remove();
}