export type FramingInput = {
  designAspect: number;
  designFov: number;
  aspect: number;
  capFov: number;
};

export type Rect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type SubjectFrame = {
  cx: number;
  cy: number;
  size: number;
};

export const MIN_NARROW_SIZE = 96;
export const FRAMING_GAP = 12;
export const FRAME_EASE_S = 0.45;
export const NARROW_VIEWPORT_PX = 768;
export const FRAMING_FOV_DESKTOP = 30;
export const FRAMING_FOV_NARROW = 40;
export const DEFAULT_HEADLINE_FALLBACK_TOP = 80;

export function fovFor({ designAspect, designFov, aspect, capFov }: FramingInput): number {
  if (designAspect <= 0) return designFov;
  if (aspect >= designAspect) return designFov;
  const narrow = aspect / designAspect;
  return designFov + (1 - narrow) * (capFov - designFov);
}

export function framingFovForViewportWidth(viewportWidth: number): number {
  return viewportWidth < NARROW_VIEWPORT_PX ? FRAMING_FOV_NARROW : FRAMING_FOV_DESKTOP;
}

export function narrowFrameGoal(
  root: Rect,
  headlineBottom: number,
  contentBlockTops: number[],
  gap = FRAMING_GAP,
  minSize = MIN_NARROW_SIZE,
): SubjectFrame | null {
  const visibleTops = contentBlockTops.filter((top) => top > 0);
  if (!visibleTops.length) return null;
  const top = headlineBottom + gap;
  const bottom = Math.min(...visibleTops) - gap;
  const size = Math.min(bottom - top, root.width * 0.8);
  if (size < minSize) return null;
  return { cx: root.width / 2, cy: (top + bottom) / 2 - root.top, size };
}

export function slotFrameGoal(root: Rect, slot: Rect): SubjectFrame {
  return {
    cx: slot.left - root.left + slot.width / 2,
    cy: slot.top - root.top + slot.height / 2,
    size: slot.height,
  };
}

export type MeasureFrameInput = {
  root: Rect;
  slot: Rect;
  viewportWidth: number;
  headlineBottom: number | null;
  contentBlockTops: number[];
};

export function measureFrameGoal(input: MeasureFrameInput): SubjectFrame {
  const { root, slot, viewportWidth, headlineBottom, contentBlockTops } = input;
  if (viewportWidth < NARROW_VIEWPORT_PX) {
    const fallbackTop = headlineBottom ?? root.top + DEFAULT_HEADLINE_FALLBACK_TOP;
    const narrow = narrowFrameGoal(root, fallbackTop, contentBlockTops);
    if (narrow) return narrow;
  }
  return slotFrameGoal(root, slot);
}

export function frameEaseFactor(dt: number, reducedMotion: boolean, frameS = FRAME_EASE_S): number {
  if (reducedMotion) return 1;
  if (dt <= 0) return 0;
  return 1 - Math.exp(-dt / frameS);
}

export function easeFrameToward(
  current: SubjectFrame,
  goal: SubjectFrame,
  dt: number,
  reducedMotion: boolean,
): SubjectFrame {
  const k = frameEaseFactor(dt, reducedMotion);
  return {
    cx: current.cx + (goal.cx - current.cx) * k,
    cy: current.cy + (goal.cy - current.cy) * k,
    size: current.size + (goal.size - current.size) * k,
  };
}

export function snapFrameToGoal(goal: SubjectFrame): SubjectFrame {
  return { cx: goal.cx, cy: goal.cy, size: goal.size };
}

export function viewOffsetForFrame(
  frame: SubjectFrame,
  width: number,
  height: number,
): { fullWidth: number; fullHeight: number; offsetX: number; offsetY: number } {
  return {
    fullWidth: width,
    fullHeight: height,
    offsetX: width / 2 - frame.cx,
    offsetY: height / 2 - frame.cy,
  };
}

const DEG = Math.PI / 180;

export function distanceForFrame(size: number, height: number, fovDeg: number): number {
  const clamped = Math.max(size, 1);
  return height / (clamped * Math.tan((fovDeg * DEG) / 2));
}

/** Camera distance so a subject of radius R fills `slotSizePx` vertically (Port assumes R = 1). */
export function distanceForSubjectFrame(
  subjectRadius: number,
  slotSizePx: number,
  height: number,
  fovDeg: number,
): number {
  const radius = Math.max(subjectRadius, 1e-6);
  return radius * distanceForFrame(slotSizePx, height, fovDeg);
}