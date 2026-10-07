import { sendExploreCommand, type ExploreMapCommand } from './explore-map-events';

export type ExploreStick = { x: number; y: number };

export type ExploreMapInput = {
  setActive: (on: boolean) => void;
  setStick: (stick: ExploreStick) => void;
  dispose: () => void;
};

function canvasTarget(): HTMLElement | null {
  return document.querySelector('canvas[role="application"]');
}

function typingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
}

export function attachExploreMapInput(
  isLive: () => boolean,
  onWheelDelta: (deltaY: number, clientX: number, clientY: number) => void,
): ExploreMapInput {
  let active = false;
  const keys = new Set<string>();
  const stick: ExploreStick = { x: 0, y: 0 };
  let detachDrag: (() => void) | null = null;

  const keyVector = (): ExploreStick => {
    const x = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0);
    const y = (keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0);
    const len = Math.hypot(x, y);
    if (len > 1) return { x: x / len, y: y / len };
    return { x, y };
  };

  const refreshStick = (): void => {
    const v = keys.size ? keyVector() : { x: 0, y: 0 };
    stick.x = v.x;
    stick.y = v.y;
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (!active || !isLive() || typingTarget(event.target)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const letter = event.key.length === 1 ? event.key.toLowerCase() : '';
    if ('wasd'.includes(letter)) {
      keys.add(letter);
      refreshStick();
      event.preventDefault();
      return;
    }
    const arrows: Record<string, 'zoom-in' | 'zoom-out' | 'prev' | 'next'> = {
      ArrowUp: 'zoom-in',
      ArrowDown: 'zoom-out',
      ArrowLeft: 'prev',
      ArrowRight: 'next',
    };
    const command = arrows[event.key];
    if (!command) return;
    if (event.repeat && command !== 'zoom-in' && command !== 'zoom-out') return;
    event.preventDefault();
    sendExploreCommand({ command } as ExploreMapCommand);
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    keys.delete(event.key.toLowerCase());
    refreshStick();
  };

  const onBlur = (): void => {
    keys.clear();
    refreshStick();
  };

  const onWheel: EventListener = (event) => {
    if (!active || !isLive()) return;
    const wheel = event as WheelEvent;
    // Upward wheel leaves the map and scrolls back. Downward wheel zooms; stage 5 has no further scroll.
    if (wheel.deltaY < 0) return;
    wheel.preventDefault();
    wheel.stopPropagation();
    onWheelDelta(wheel.deltaY, wheel.clientX, wheel.clientY);
  };

  const bindCanvas = (): void => {
    const canvas = canvasTarget();
    if (!canvas || detachDrag) return;
    const wheelOpts: AddEventListenerOptions = { passive: false };
    canvas.addEventListener('wheel', onWheel, wheelOpts);
    detachDrag = () => canvas.removeEventListener('wheel', onWheel);
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  return {
    setActive(on) {
      active = on;
      if (on) bindCanvas();
      else {
        detachDrag?.();
        detachDrag = null;
        keys.clear();
        stick.x = stick.y = 0;
      }
    },
    setStick(next) {
      stick.x = next.x;
      stick.y = next.y;
    },
    dispose() {
      detachDrag?.();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    },
  };
}
