import { describe, expect, it, vi } from 'vitest';

import { attachInput } from '../../../src/engine/input/attach-input';

type Listener = (event: Event) => void;

class FakeTarget {
  private listeners = new Map<string, Map<Listener, AddEventListenerOptions | boolean | undefined>>();

  addEventListener(
    type: string,
    listener: Listener,
    options?: AddEventListenerOptions | boolean,
  ): void {
    let bucket = this.listeners.get(type);
    if (!bucket) {
      bucket = new Map();
      this.listeners.set(type, bucket);
    }
    bucket.set(listener, options);
  }

  removeEventListener(type: string, listener: Listener): void {
    const bucket = this.listeners.get(type);
    if (!bucket) return;
    bucket.delete(listener);
    if (bucket.size === 0) this.listeners.delete(type);
  }

  listenerCount(type: string): number {
    return this.listeners.get(type)?.size ?? 0;
  }

  dispatch(type: string, event: Event): void {
    const bucket = this.listeners.get(type);
    if (!bucket) return;
    for (const listener of bucket.keys()) listener(event);
  }
}

function wheelEvent(deltaY: number): WheelEvent {
  const event = new Event('wheel', { bubbles: true, cancelable: true }) as WheelEvent;
  Object.defineProperty(event, 'deltaY', { value: deltaY });
  return event;
}

function keyEvent(
  type: 'keydown' | 'keyup',
  key: string,
  init: { shiftKey?: boolean; repeat?: boolean; target?: EventTarget } = {},
): KeyboardEvent {
  const event = new Event(type, { bubbles: true, cancelable: true }) as KeyboardEvent;
  Object.defineProperty(event, 'key', { value: key });
  Object.defineProperty(event, 'shiftKey', { value: init.shiftKey ?? false });
  Object.defineProperty(event, 'repeat', { value: init.repeat ?? false });
  Object.defineProperty(event, 'target', {
    value: init.target ?? null,
    configurable: true,
  });
  return event;
}

function attachFixture(gateShown: boolean) {
  const target = new FakeTarget() as unknown as Window;
  const send = vi.fn();
  const viewportHeight = () => 1000;
  const { detach } = attachInput(target, send, {
    viewportHeight,
    gateShown: () => gateShown,
  });
  return { target: target as unknown as FakeTarget, send, detach };
}

describe('attachInput', () => {
  it('clamps wheel delta to ±500 px and scales by Port VH_PER_WHEEL', () => {
    const { target, send } = attachFixture(false);
    const huge = wheelEvent(2000);
    target.dispatch('wheel', huge);
    expect(huge.defaultPrevented).toBe(true);
    expect(send).toHaveBeenCalledWith({ type: 'scrollBy', delta: 500 * 0.048 });

    send.mockClear();
    target.dispatch('wheel', wheelEvent(-900));
    expect(send).toHaveBeenCalledWith({ type: 'scrollBy', delta: -500 * 0.048 });

    send.mockClear();
    target.dispatch('wheel', wheelEvent(120));
    expect(send).toHaveBeenCalledWith({ type: 'scrollBy', delta: 120 * 0.048 });
  });

  it('maps touch drag through VH_PER_TOUCH_PX', () => {
    const { target, send } = attachFixture(false);
    const touchStart = new Event('touchstart', { bubbles: true }) as TouchEvent;
    Object.defineProperty(touchStart, 'touches', { value: [{ clientY: 200 }] });
    const touchMove = new Event('touchmove', { bubbles: true }) as TouchEvent;
    Object.defineProperty(touchMove, 'touches', { value: [{ clientY: 150 }] });
    target.dispatch('touchstart', touchStart);
    target.dispatch('touchmove', touchMove);
    expect(send).toHaveBeenCalledWith({ type: 'scrollBy', delta: 50 * 0.11 });
  });

  it('maps arrow and page keys to Port VH_PER_KEY', () => {
    const { target, send } = attachFixture(false);
    target.dispatch('keydown', keyEvent('keydown', 'ArrowDown'));
    expect(send).toHaveBeenLastCalledWith({ type: 'scrollBy', delta: 8 });
    target.dispatch('keydown', keyEvent('keydown', 'ArrowUp'));
    expect(send).toHaveBeenLastCalledWith({ type: 'scrollBy', delta: -8 });
    target.dispatch('keydown', keyEvent('keydown', 'PageDown'));
    expect(send).toHaveBeenLastCalledWith({ type: 'scrollBy', delta: 35 });
    target.dispatch('keydown', keyEvent('keydown', 'PageUp'));
    expect(send).toHaveBeenLastCalledWith({ type: 'scrollBy', delta: -35 });
    target.dispatch('keydown', keyEvent('keydown', ' '));
    expect(send).toHaveBeenLastCalledWith({ type: 'scrollBy', delta: 35 });
    target.dispatch('keydown', keyEvent('keydown', ' ', { shiftKey: true }));
    expect(send).toHaveBeenLastCalledWith({ type: 'scrollBy', delta: -35 });
    target.dispatch('keydown', keyEvent('keydown', 'Home'));
    expect(send).toHaveBeenLastCalledWith({ type: 'scrollBy', delta: -1e4 });
    target.dispatch('keydown', keyEvent('keydown', 'End'));
    expect(send).toHaveBeenLastCalledWith({ type: 'scrollBy', delta: 1e4 });
  });

  it('starts and ends hold only when the gate is shown', () => {
    const off = attachFixture(false);
    off.target.dispatch('keydown', keyEvent('keydown', ' '));
    expect(off.send).not.toHaveBeenCalledWith({ type: 'holdStart' });
    expect(off.send).toHaveBeenCalledWith({ type: 'scrollBy', delta: 35 });

    const on = attachFixture(true);
    on.send.mockClear();
    const down = keyEvent('keydown', ' ', { repeat: false });
    on.target.dispatch('keydown', down);
    expect(on.send).toHaveBeenCalledWith({ type: 'holdStart' });
    expect(on.send).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'scrollBy' }));

    on.send.mockClear();
    on.target.dispatch('keydown', keyEvent('keydown', ' ', { repeat: true }));
    expect(on.send).not.toHaveBeenCalled();

    on.target.dispatch('keyup', keyEvent('keyup', ' '));
    expect(on.send).toHaveBeenCalledWith({ type: 'holdEnd' });

    on.send.mockClear();
    on.target.dispatch('keydown', keyEvent('keydown', 'Enter'));
    expect(on.send).toHaveBeenCalledWith({ type: 'holdStart' });
    on.target.dispatch('keyup', keyEvent('keyup', 'Enter'));
    expect(on.send).toHaveBeenCalledWith({ type: 'holdEnd' });
  });

  it('ignores keys while typing in an input', () => {
    const input = { tagName: 'INPUT' } as unknown as EventTarget;
    const { target, send } = attachFixture(true);
    target.dispatch('keydown', keyEvent('keydown', 'ArrowDown', { target: input }));
    target.dispatch('keydown', keyEvent('keydown', ' ', { target: input }));
    expect(send).not.toHaveBeenCalled();
  });

  it('detach removes every listener', () => {
    const target = new FakeTarget() as unknown as Window;
    const send = vi.fn();
    const { detach } = attachInput(
      target,
      send,
      { viewportHeight: () => 800, gateShown: () => false },
    );
    const fake = target as unknown as FakeTarget;
    expect(fake.listenerCount('wheel')).toBe(1);
    expect(fake.listenerCount('keydown')).toBe(1);
    detach();
    expect(fake.listenerCount('wheel')).toBe(0);
    expect(fake.listenerCount('touchstart')).toBe(0);
    expect(fake.listenerCount('keydown')).toBe(0);
    expect(fake.listenerCount('keyup')).toBe(0);

    fake.dispatch('wheel', wheelEvent(100));
    expect(send).not.toHaveBeenCalled();
  });
});