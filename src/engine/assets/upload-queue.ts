export type IdleScheduler = {
  requestIdleCallback: (work: () => void) => number;
  cancelIdleCallback: (handle: number) => void;
};

export type UploadQueue = {
  enqueue: (work: () => void) => void;
  flush: () => void;
  cancel: () => void;
  pending: () => number;
};

export function createUploadQueue(scheduler: IdleScheduler): UploadQueue {
  const pending: Array<() => void> = [];
  let idleHandle: number | null = null;

  const runNext = (): void => {
    idleHandle = null;
    const job = pending.shift();
    if (!job) return;
    job();
    if (pending.length > 0) schedule();
  };

  const schedule = (): void => {
    if (idleHandle !== null) return;
    idleHandle = scheduler.requestIdleCallback(runNext);
  };

  const enqueue = (work: () => void): void => {
    pending.push(work);
    schedule();
  };

  const flush = (): void => {
    if (idleHandle !== null) {
      scheduler.cancelIdleCallback(idleHandle);
      idleHandle = null;
    }
    while (pending.length > 0) {
      pending.shift()!();
    }
  };

  const cancel = (): void => {
    if (idleHandle !== null) {
      scheduler.cancelIdleCallback(idleHandle);
      idleHandle = null;
    }
    pending.length = 0;
  };

  return {
    enqueue,
    flush,
    cancel,
    pending: () => pending.length,
  };
}