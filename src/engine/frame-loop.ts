export type VisibilityDoc = {
  visibilityState: string;
  addEventListener: (
    type: 'visibilitychange',
    listener: () => void,
  ) => void;
  removeEventListener: (
    type: 'visibilitychange',
    listener: () => void,
  ) => void;
};

export type StartFrameLoopOptions = {
  step: (dt: number) => void;
  raf: (callback: (time: number) => void) => number;
  caf: (id: number) => void;
  doc: VisibilityDoc;
};

const MAX_DT_S = 0.1;

export function startFrameLoop(options: StartFrameLoopOptions): { stop: () => void } {
  const { step, raf, caf, doc } = options;
  let frameId: number | null = null;
  let lastTime: number | null = null;
  let active = true;

  const schedule = (): void => {
    if (active && frameId === null) {
      frameId = raf(tick);
    }
  };

  const onVisibility = (): void => {
    if (doc.visibilityState === 'visible') {
      lastTime = null;
      schedule();
    }
  };

  const tick = (time: number): void => {
    if (!active) return;
    frameId = null;

    if (doc.visibilityState === 'hidden') {
      lastTime = null;
      return;
    }

    const dt =
      lastTime === null ? 0 : Math.min(Math.max(0, (time - lastTime) / 1000), MAX_DT_S);
    lastTime = time;
    if (dt > 0) step(dt);
    schedule();
  };

  doc.addEventListener('visibilitychange', onVisibility);
  schedule();

  return {
    stop() {
      active = false;
      if (frameId !== null) caf(frameId);
      doc.removeEventListener('visibilitychange', onVisibility);
      frameId = null;
      lastTime = null;
    },
  };
}