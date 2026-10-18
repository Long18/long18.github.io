/** Where the title corner and the four beat slots sit. Single source for the layer and the layout test. */

export type Slot = 'tl' | 'tr' | 'bl' | 'br';
export type SlotRect = { left: number; top: number; width: number; height: number };

export const NARROW_BELOW = 768;
const EDGE = 20; // --edge-x
const TITLE_TOP = 72; // below the 44 px sound button at 16 px
const TITLE_HEIGHT = 64;
const PILL_RESERVE = 88;
const SLOT_HEIGHT = 96;
const SLOT_SHARE = 0.22;
const NARROW_HEIGHT = 64;
const DOCK_RESERVE = 124; // dock 72 + its 16 px offset, plus the 36 px keys line above it

export const isNarrow = (width: number) => width < NARROW_BELOW;
export const maxVisibleBeats = (width: number) => (isNarrow(width) ? 1 : 2);

/** Width the title text may use: 22% of the viewport on wide screens, the full row on narrow. */
export function titleTextWidth(width: number): number {
  return isNarrow(width) ? width - 2 * EDGE - PILL_RESERVE : Math.round(width * SLOT_SHARE);
}

export function titleRect(width: number): SlotRect {
  const textWidth = titleTextWidth(width);
  return { left: EDGE, top: TITLE_TOP, width: isNarrow(width) ? width - 2 * EDGE : textWidth + PILL_RESERVE, height: TITLE_HEIGHT };
}

export function slotRect(slot: Slot, width: number, height: number): SlotRect {
  if (isNarrow(width)) {
    return { left: EDGE, top: height - DOCK_RESERVE - NARROW_HEIGHT, width: width - 2 * EDGE, height: NARROW_HEIGHT };
  }
  const slotWidth = Math.round(width * SLOT_SHARE);
  const left = slot === 'tl' || slot === 'bl' ? EDGE : width - EDGE - slotWidth;
  const top = slot === 'tl' ? TITLE_TOP + TITLE_HEIGHT + 32 : slot === 'tr' ? TITLE_TOP + 12 : height - EDGE - SLOT_HEIGHT;
  return { left, top, width: slotWidth, height: SLOT_HEIGHT };
}
