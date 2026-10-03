import type { EngineIntent } from '../core/engine/snapshot';
import { keyDeltaVh, touchDeltaVh, wheelDeltaVh } from './scroll-input-constants';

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

export function attachInput(
  target: HTMLElement | Window,
  send: (intent: EngineIntent) => void,
  opts: AttachInputOptions,
): { detach: () => void } {
  let touchY: number | null = null;
  let holdKeyDown = false;
  void opts.viewportHeight;

  const onWheel: EventListener = (event) => {
    const wheel = event as WheelEvent;
    wheel.preventDefault();
    send({ type: 'scrollBy', delta: wheelDeltaVh(wheel.deltaY) });
  };

  const onTouchStart: EventListener = (event) => {
    const touch = event as TouchEvent;
    touchY = touch.touches[0]?.clientY ?? null;
  };

  const onTouchMove: EventListener = (event) => {
    const touch = event as TouchEvent;
    const y = touch.touches[0]?.clientY;
    if (y === undefined || touchY === null) return;
    send({ type: 'scrollBy', delta: touchDeltaVh(touchY - y) });
    touchY = y;
  };

  const onTouchEnd: EventListener = () => {
    touchY = null;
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

    const delta = keyDeltaVh(key.key, key.shiftKey);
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