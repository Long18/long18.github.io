import { describe, expect, it } from 'vitest';

import { visibleBeats } from '../../src/panels/beat-schedule';
import { maxVisibleBeats, slotRect, titleRect, type Slot, type SlotRect } from '../../src/panels/beat-slots';
import { STAGE_BEATS } from '../../src/panels/stage-text-beats';

const SLOTS: Slot[] = ['tl', 'tr', 'bl', 'br'];
const MARGIN = 20;

const right = (r: SlotRect) => r.left + r.width;
const bottom = (r: SlotRect) => r.top + r.height;
const overlap = (a: SlotRect, b: SlotRect) =>
  a.left < right(b) && b.left < right(a) && a.top < bottom(b) && b.top < bottom(a);

/** HUD boxes at the edges (px): sound button, top-right controls, centred ruler, bottom dock. */
function hudBoxes(width: number, height: number): SlotRect[] {
  const narrow = width < 768;
  return [
    { left: 20, top: 16, width: 44, height: 44 },
    narrow
      ? { left: 84, top: 16, width: width - 104, height: 44 }
      : { left: width - 20 - 240, top: 16, width: 240, height: 44 },
    ...(narrow ? [] : [{ left: width / 2 - 150, top: 16, width: 300, height: 60 }]),
    { left: Math.max(20, width / 2 - 218), top: height - 16 - 72, width: Math.min(436, width - 40), height: 72 },
  ];
}

describe.each([
  [1440, 900],
  [500, 900],
])('beat layout at %i x %i', (width, height) => {
  const narrow = width < 768;
  const rects = SLOTS.map((slot) => slotRect(slot, width, height));

  it('keeps every slot and the title inside the viewport margins', () => {
    for (const r of [...rects, titleRect(width)]) {
      expect(r.left).toBeGreaterThanOrEqual(MARGIN);
      expect(r.top).toBeGreaterThanOrEqual(MARGIN);
      expect(right(r)).toBeLessThanOrEqual(width - MARGIN);
      expect(bottom(r)).toBeLessThanOrEqual(height - MARGIN);
    }
  });

  it('keeps distinct slots, the title corner and the HUD apart', () => {
    const slots = narrow ? [rects[0]!] : rects; // narrow collapses all four into one bottom slot
    slots.forEach((a, i) => {
      slots.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false));
      expect(overlap(a, titleRect(width))).toBe(false);
      hudBoxes(width, height).forEach((box) => expect(overlap(a, box)).toBe(false));
    });
    hudBoxes(width, height).forEach((box) => expect(overlap(titleRect(width), box)).toBe(false));
  });

  it('keeps the scene centre free: no slot covers the middle third', () => {
    const third = { left: width / 3, top: height * 0.2, width: width / 3, height: height * 0.6 };
    const slots = narrow ? [] : rects;
    slots.forEach((r) => expect(overlap(r, third)).toBe(false));
  });

  it('shows at most the allowed beats and never two in one slot, at every progress', () => {
    for (const beats of Object.values(STAGE_BEATS)) {
      const items = beats.map((b) => ({ ...b, id: b.field }));
      for (let i = 0; i <= 200; i += 1) {
        const shown = visibleBeats(items, i / 200, maxVisibleBeats(width));
        expect(shown.length).toBeLessThanOrEqual(narrow ? 1 : 2);
        expect(new Set(shown.map((b) => b.slot)).size).toBe(shown.length);
      }
    }
  });
});

describe('beat windows', () => {
  it('shows a line at t = 0 on every stage that has beats', () => {
    for (const [id, beats] of Object.entries(STAGE_BEATS)) {
      if (beats.length === 0) continue;
      const items = beats.map((b) => ({ ...b, id: b.field }));
      expect(visibleBeats(items, 0, 2).length, id).toBeGreaterThan(0);
    }
  });

  it('resolves a slot clash to the later beat and keeps the latest two', () => {
    const b = (id: string, start: number, end: number, slot: Slot) => ({ id, start, end, slot });
    const shown = visibleBeats([b('a', 0, 1, 'tl'), b('b', 0.2, 1, 'tl'), b('c', 0.3, 1, 'tr'), b('d', 0.4, 1, 'bl')], 0.5, 2);
    expect(shown.map((x) => x.id)).toEqual(['c', 'd']);
  });
});
