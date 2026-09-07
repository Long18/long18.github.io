import type { EngineIntent } from '../core/engine/snapshot';

const WHEEL_CLAMP = 500;
const ARROW_DELTA_VH = 0.1;
const PAGE_DELTA_VH = 1;

export type AttachInputOptions = {
  viewportHeight: () => number;
  gateShown: () => boolean;
};

function tagNameOf(target: EventTarget | null): string | null {
  if (!target || typeof target !== 'object' || !('tagName' in target)) return null;
  const tag = (target as { tagName: string }).tagName;
  return typeof tag === 'string' ? tag.toUpperCase() : null;
}

function isEditableTarget(target: EventTarget | null): boolean {
  const tag = tagNameOf(target);
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (
    typeof Element !== 'undefined' &&
    target instanceof Element &&
    target.closest('[contenteditable=""], [contenteditable="true"]')
  ) {
    return true;
  }
  return false;
}

function clampWheelDelta(deltaY: number, viewportHeight: number): number {
  const clamped = Math.min(Math.max(deltaY, -WHEEL_CLAMP), WHEEL_CLAMP);
  return clamped / viewportHeight;
}

function touchDragVh(deltaPx: number, viewportHeight: number): number {
  return deltaPx / viewportHeight;
}

export function attachInput(
  target: HTMLElement | Window,
  send: (intent: EngineIntent) => void,
  opts: AttachInputOptions,
): { detach: () => void } {
  let touchY: number | null = null;
  let holdKeyDown = false;

  const onWheel: EventListener = (event) => {
    const wheel = event as WheelEvent;
    wheel.preventDefault();
    send({ type: 'scrollBy', delta: clampWheelDelta(wheel.deltaY, opts.viewportHeight()) });
  };

  const onTouchStart: EventListener = (event) => {
    const touch = event as TouchEvent;
    touchY = touch.touches[0]?.clientY ?? null;
  };

  const onTouchMove: EventListener = (event) => {
    const touch = event as TouchEvent;
    const y = touch.touches[0]?.clientY;
    if (y === undefined || touchY === null) return;
    send({ type: 'scrollBy', delta: touchDragVh(touchY - y, opts.viewportHeight()) });
    touchY = y;
  };

  const onTouchEnd: EventListener = () => {
    touchY = null;
  };

  const scrollFromKey = (key: string, shiftKey: boolean): number | null => {
    if (key === 'ArrowDown') return ARROW_DELTA_VH;
    if (key === 'ArrowUp') return -ARROW_DELTA_VH;
    if (key === 'PageDown') return PAGE_DELTA_VH;
    if (key === 'PageUp') return -PAGE_DELTA_VH;
    if (key === ' ' && shiftKey) return -PAGE_DELTA_VH;
    if (key === ' ' && !shiftKey) return PAGE_DELTA_VH;
    return null;
  };

  const isHoldKey = (key: string) => key === ' ' || key === 'Enter';

  const onKeyDown: EventListener = (event) => {
    const key = event as KeyboardEvent;
    if (isEditableTarget(key.target)) return;

    const gate = opts.gateShown();
    if (gate && isHoldKey(key.key) && !key.shiftKey) {
      if (key.repeat) return;
      key.preventDefault();
      if (!holdKeyDown) {
        holdKeyDown = true;
        send({ type: 'holdStart' });
      }
      return;
    }

    const delta = scrollFromKey(key.key, key.shiftKey);
    if (delta === null) return;
    key.preventDefault();
    send({ type: 'scrollBy', delta });
  };

  const onKeyUp: EventListener = (event) => {
    const key = event as KeyboardEvent;
    if (isEditableTarget(key.target)) return;
    if (!opts.gateShown() || !isHoldKey(key.key) || key.shiftKey) return;
    if (!holdKeyDown) return;
    holdKeyDown = false;
    send({ type: 'holdEnd' });
  };

  const wheelOpts: AddEventListenerOptions = { passive: false };
  target.addEventListener('wheel', onWheel, wheelOpts);
  target.addEventListener('touchstart', onTouchStart);
  target.addEventListener('touchmove', onTouchMove);
  target.addEventListener('touchend', onTouchEnd);
  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);

  return {
    detach() {
      target.removeEventListener('wheel', onWheel, wheelOpts);
      target.removeEventListener('touchstart', onTouchStart);
      target.removeEventListener('touchmove', onTouchMove);
      target.removeEventListener('touchend', onTouchEnd);
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
      holdKeyDown = false;
      touchY = null;
    },
  };
}