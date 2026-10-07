function clamp11(value: number): number {
  if (value < -1) return -1;
  if (value > 1) return 1;
  return value;
}

function pointerFromEvent(target: HTMLElement, clientX: number, clientY: number): [number, number] {
  const rect = target.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return [0, 0];
  const x = clamp11(((clientX - rect.left) / rect.width) * 2 - 1);
  const y = clamp11(-(((clientY - rect.top) / rect.height) * 2 - 1));
  return [x, y];
}

export function attachPointer(
  target: HTMLElement,
  onPointer: (x: number, y: number) => void,
): { detach: () => void } {
  const onMove = (event: PointerEvent): void => {
    const [x, y] = pointerFromEvent(target, event.clientX, event.clientY);
    onPointer(x, y);
  };

  // The HUD sits over the canvas, so listen on the window and measure against the target.
  const host = target.ownerDocument.defaultView ?? window;
  host.addEventListener('pointermove', onMove);
  return {
    detach() {
      host.removeEventListener('pointermove', onMove);
    },
  };
}