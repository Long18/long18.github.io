import type { Intent } from '../core/snapshot';

function ndc(event: PointerEvent): { x: number; y: number } {
  const width = Math.max(window.innerWidth, 1);
  const height = Math.max(window.innerHeight, 1);
  return {
    x: (event.clientX / width) * 2 - 1,
    y: (event.clientY / height) * 2 - 1,
  };
}

function onControl(event: PointerEvent): boolean {
  return event.target instanceof Element && Boolean(event.target.closest('button, a, input, textarea'));
}

/** While the opening gate is up, a drag is a circle stroke. A finished circle passes the gate. */
export function attachGateDraw(send: (intent: Intent) => void, isGate: () => boolean): () => void {
  let drawing = false;

  const onDown = (event: PointerEvent): void => {
    if (!isGate() || onControl(event)) return;
    drawing = true;
    const point = ndc(event);
    send({ type: 'strokeSample', x: point.x, y: point.y, t: event.timeStamp });
  };

  const onMove = (event: PointerEvent): void => {
    if (!drawing || !isGate()) return;
    const point = ndc(event);
    send({ type: 'strokeSample', x: point.x, y: point.y, t: event.timeStamp });
  };

  const onUp = (): void => {
    if (!drawing) return;
    drawing = false;
    send({ type: 'strokeEnd' });
  };

  window.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  return () => {
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
  };
}
