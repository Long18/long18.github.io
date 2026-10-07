export type Disposable = { dispose(): void };

export type DisposalTracker = {
  track: <T extends Disposable>(disposable: T) => T;
  listen: (target: EventTarget, type: string, fn: EventListener) => void;
  timeout: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  interval: (fn: () => void, ms: number) => ReturnType<typeof setInterval>;
  signal: AbortSignal;
  release: () => void;
};

export function createDisposalTracker(): DisposalTracker {
  const disposables: Disposable[] = [];
  const listeners: Array<{ target: EventTarget; type: string; fn: EventListener }> = [];
  const timers: ReturnType<typeof setTimeout>[] = [];
  const intervals: ReturnType<typeof setInterval>[] = [];
  const controller = new AbortController();
  let released = false;

  const track = <T extends Disposable>(disposable: T): T => {
    disposables.push(disposable);
    return disposable;
  };

  const listen = (target: EventTarget, type: string, fn: EventListener): void => {
    target.addEventListener(type, fn);
    listeners.push({ target, type, fn });
  };

  const timeout = (fn: () => void, ms: number): ReturnType<typeof setTimeout> => {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  };

  const interval = (fn: () => void, ms: number): ReturnType<typeof setInterval> => {
    const id = setInterval(fn, ms);
    intervals.push(id);
    return id;
  };

  const release = (): void => {
    if (released) return;
    released = true;

    for (const item of disposables) {
      item.dispose();
    }
    for (const { target, type, fn } of listeners) {
      target.removeEventListener(type, fn);
    }
    for (const id of timers) {
      clearTimeout(id);
    }
    for (const id of intervals) {
      clearInterval(id);
    }
    controller.abort();
  };

  return { track, listen, timeout, interval, signal: controller.signal, release };
}