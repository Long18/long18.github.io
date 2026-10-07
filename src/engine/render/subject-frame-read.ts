import {
  measureFrameGoal,
  snapFrameToGoal,
  type SubjectFrame,
} from '../camera/framing';

export const SUBJECT_FRAME_ROOT = '[data-scene-root]';
export const SUBJECT_FRAME_SLOT = '[data-subject-slot][data-active="true"]';
export const SUBJECT_FRAME_HEADLINE = '[data-frame-headline][data-active="true"]';
export const SUBJECT_FRAME_BLOCK = '[data-frame-block]';

function rect(el: Element): DOMRect {
  return el.getBoundingClientRect();
}

function activeOrFirst(selector: string): Element | null {
  return (
    document.querySelector(`${selector}[data-active="true"]`) ??
    document.querySelector(selector)
  );
}

function canReadDom(): boolean {
  return typeof document !== 'undefined' && typeof document.querySelector === 'function';
}

function readRects(): { root: DOMRect; slot: DOMRect } | null {
  if (!canReadDom()) return null;
  const rootEl = document.querySelector(SUBJECT_FRAME_ROOT);
  const slotEl = activeOrFirst('[data-subject-slot]');
  if (!rootEl || !slotEl) return null;
  const root = rect(rootEl);
  const slot = rect(slotEl);
  if (root.width <= 0 || root.height <= 0 || slot.height <= 0) return null;
  return { root, slot };
}

function headlineBottom(): number | null {
  if (!canReadDom()) return null;
  const headline = activeOrFirst('[data-frame-headline]');
  if (!headline) return null;
  return rect(headline).bottom;
}

function contentBlockTops(): number[] {
  if (!canReadDom()) return [];
  const root = document.querySelector(SUBJECT_FRAME_ROOT);
  if (!root) return [];
  const blocks = root.querySelectorAll(SUBJECT_FRAME_BLOCK);
  return [...blocks].map((el) => rect(el).top).filter((top) => top > 0);
}

export type SubjectFrameMeasure = {
  goal: SubjectFrame;
  current: SubjectFrame;
};

export type SubjectFrameReader = {
  goal: SubjectFrame;
  current: SubjectFrame;
  remeasure: (snap?: boolean, expectedStageId?: string | null) => boolean;
};

export function createSubjectFrameReader(): SubjectFrameReader {
  const goal: SubjectFrame = { cx: 0, cy: 0, size: 0 };
  const current: SubjectFrame = { cx: 0, cy: 0, size: 0 };

  const remeasure = (snap = false, expectedStageId?: string | null): boolean => {
    const read = readRects();
    if (!read) return false;
    if (expectedStageId && canReadDom()) {
      const rootEl = document.querySelector(SUBJECT_FRAME_ROOT);
      const domStage = rootEl?.getAttribute('data-stage');
      if (domStage && domStage !== expectedStageId) return false;
    }
    const next = measureFrameGoal({
      root: read.root,
      slot: read.slot,
      viewportWidth: read.root.width,
      headlineBottom: headlineBottom(),
      contentBlockTops: contentBlockTops(),
    });
    goal.cx = next.cx;
    goal.cy = next.cy;
    goal.size = next.size;
    if (snap || current.size <= 0) {
      const snapped = snapFrameToGoal(goal);
      current.cx = snapped.cx;
      current.cy = snapped.cy;
      current.size = snapped.size;
    }
    return true;
  };

  return { goal, current, remeasure };
}