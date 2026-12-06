import { type CoverKind, COVER_SPECS } from '@long18/engine-core/covers/cover-kind';

export type HandoverStep = {
  t: number;
  swapped: boolean;
  done: boolean;
};

export type Handover = {
  step: (dt: number) => HandoverStep;
  frameKept: () => void;
};

const HANDOVER_S = 1.2;
const CAPTURE_WAIT_S = 0.25;

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export function createHandover(
  kind: CoverKind,
  options: { reducedMotion: boolean },
): Handover {
  const effectiveKind: CoverKind = options.reducedMotion ? 'cut' : kind;
  const spec = COVER_SPECS[effectiveKind];

  if (effectiveKind === 'cut') {
    return {
      frameKept: () => {},
      step: () => ({ t: 1, swapped: true, done: true }),
    };
  }

  let wait = 0;
  let ready = !spec.needsOutgoingFrame;
  let frameCaptured = false;
  let elapsed = 0;
  let swapped = false;
  let done = false;

  const frameKept = (): void => {
    frameCaptured = true;
    if (spec.needsOutgoingFrame) ready = true;
  };

  const step = (dt: number): HandoverStep => {
    if (done) return { t: 1, swapped, done: true };

    if (!ready) {
      wait += dt;
      ready = frameCaptured || wait >= CAPTURE_WAIT_S;
    }

    if (ready) elapsed += dt;

    const t = clamp01(elapsed / HANDOVER_S);

    if (ready && t >= spec.swapAt && !swapped) swapped = true;

    if (t >= 1) done = true;

    return { t, swapped, done };
  };

  return { step, frameKept };
}