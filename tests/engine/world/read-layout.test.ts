import { describe, expect, it } from 'vitest';

import { readLayout } from '../../../src/engine/world/actors/read-layout';

describe('readLayout', () => {
  it('maps anchor rects into the section box by id', () => {
    const layout = readLayout(
      [
        { id: 'basin', x: 120, y: 340, w: 200, h: 80 },
        { id: 'road', x: 20, y: 60, w: 1000, h: 4 },
      ],
      { x: 20, y: 40 },
    );
    expect(layout).toEqual({
      basin: { x: 100, y: 300, w: 200, h: 80 },
      road: { x: 0, y: 20, w: 1000, h: 4 },
    });
  });

  it('keeps the first rect for a repeated id and skips empty ids', () => {
    const layout = readLayout(
      [
        { id: 'a', x: 1, y: 1, w: 1, h: 1 },
        { id: 'a', x: 9, y: 9, w: 9, h: 9 },
        { id: '', x: 5, y: 5, w: 5, h: 5 },
      ],
      { x: 0, y: 0 },
    );
    expect(layout).toEqual({ a: { x: 1, y: 1, w: 1, h: 1 } });
  });

  it('is empty for no anchors', () => {
    expect(readLayout([], { x: 0, y: 0 })).toEqual({});
  });
});
