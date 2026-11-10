import { describe, expect, it } from 'vitest';

import {
  CELL_H,
  CELL_W,
  flyTransforms,
  foldPanels,
  introDelay,
  itemIndex,
  rankOf,
  suitOf,
  toFloor,
  visibleCells,
} from '../../src/plain/works/works-floor-math';

describe('works floor: drag to pan', () => {
  it('turns a straight screen drag into a floor move of the same sign along the drag', () => {
    const [fx, fy] = toFloor(100, 0);
    expect(Math.hypot(fx, fy)).toBeCloseTo(100, 5); // sideways has no foreshortening
    expect(fx).toBeGreaterThan(0);
  });

  it('stretches a vertical drag, because the floor is seen at a steep tilt', () => {
    const [fx, fy] = toFloor(0, 100);
    expect(Math.hypot(fx, fy)).toBeGreaterThan(200);
  });
});

describe('works floor: which card lies where', () => {
  it('is stable and never repeats a project in neighbouring cells when there are enough projects', () => {
    expect(itemIndex(3, -2, 31)).toBe(itemIndex(3, -2, 31));
    for (const [x, y] of [[0, 0], [4, 7], [-5, 3]]) {
      const here = itemIndex(x, y, 31);
      expect([itemIndex(x + 1, y, 31), itemIndex(x, y + 1, 31), itemIndex(x - 1, y, 31), itemIndex(x, y - 1, 31)]).not.toContain(here);
    }
  });

  it('survives an empty or single-project list', () => {
    expect(itemIndex(5, 5, 0)).toBe(0);
    expect(itemIndex(5, 5, 1)).toBe(0);
  });

  it('gives ranks A to K and cycles suits by category order', () => {
    expect([0, 9, 12, 13].map(rankOf)).toEqual(['A', '10', 'K', 'A']);
    expect([0, 1, 2, 3, 4].map(suitOf)).toEqual(['spade', 'heart', 'diamond', 'club', 'spade']);
  });
});

describe('works floor: what to render', () => {
  it('keeps a bounded window of cells around the view, more ahead than behind', () => {
    const cells = visibleCells(0, 0, 1290, 700);
    expect(cells.length).toBeGreaterThan(60);
    expect(cells.length).toBeLessThan(260);
    expect(Math.min(...cells.map((c) => c.depth))).toBeLessThan(-1000);
    expect(Math.max(...cells.map((c) => c.depth))).toBeLessThan(850);
  });

  it('is centred on the given cell', () => {
    const a = visibleCells(0, 0, 1290, 700).length;
    const b = visibleCells(40, -25, 1290, 700).length;
    expect(b).toBe(a);
    expect(visibleCells(40, -25, 1290, 700).some((c) => c.x === 40 && c.y === -25)).toBe(true);
  });

  it('makes the cards nearest the camera fall first', () => {
    expect(introDelay(800, 0)).toBeLessThan(introDelay(-800, 0));
    expect(introDelay(0, 0)).toBeLessThan(introDelay(0, 1));
    expect(CELL_W).toBeGreaterThan(0);
    expect(CELL_H).toBeGreaterThan(0);
  });
});

describe('works floor: folding tall pictures', () => {
  it('leaves a picture that is close to a card alone', () => {
    expect(foldPanels(1024, 1024)).toBe(1);
    expect(foldPanels(365, 599)).toBe(1);
    expect(foldPanels(1280, 720)).toBe(1);
  });

  it('folds a tall picture in two, a very tall one in three', () => {
    expect(foldPanels(688, 1560)).toBe(2);
    expect(foldPanels(688, 2008)).toBe(2);
    expect(foldPanels(400, 1900)).toBe(3);
  });

  it('never folds when the size is unknown', () => {
    expect(foldPanels(null, null)).toBe(1);
    expect(foldPanels(0, 100)).toBe(1);
  });
});

describe('works floor: flying a card to the middle', () => {
  const rect = { left: 100, top: 300, width: 120, height: 90 };
  const view = { width: 1000, height: 800 };

  it('starts lying down where the card is and ends standing up, centred', () => {
    const { from, to } = flyTransforms(rect, view, 0.46);
    expect(from).toContain('rotateX(65deg)');
    expect(from).toContain('translate3d(-340px,-23px,0)'); // card centre (160, 345) minus view centre (500, 368)
    expect(to).toContain('rotateX(0deg) rotateZ(0deg)');
    expect(to).toContain('translate3d(0px,0,0)');
  });

  it('shifts a folded leaflet left so the unfolded sheet is centred', () => {
    const one = flyTransforms(rect, view, 0.46, 1).to;
    const three = flyTransforms(rect, view, 0.46, 3).to;
    expect(one).toContain('translate3d(0px');
    expect(three).not.toContain('translate3d(0px');
    expect(three).toMatch(/translate3d\(-\d/);
  });
});
