import { describe, expect, it, vi } from 'vitest';

import { centeredScrollLeft, scrollActiveTabToCenter } from '../../../src/admin/shell/center-active-tab';

describe('centeredScrollLeft', () => {
  it('keeps a centred tab where it is', () => {
    // nav [0..200], tab [75..125] → centres both at 100
    expect(centeredScrollLeft(0, 0, 200, 75, 50)).toBe(0);
  });

  it('scrolls right so a left-heavy tab lands in the middle', () => {
    // nav [0..200], tab [0..40] → tab centre 20, nav centre 100, delta -80
    expect(centeredScrollLeft(0, 0, 200, 0, 40)).toBe(-80);
  });

  it('scrolls left so a right-side tab lands in the middle', () => {
    // nav [0..200], tab [160..200] → tab centre 180, nav centre 100, delta +80
    expect(centeredScrollLeft(0, 0, 200, 160, 40)).toBe(80);
  });
});

describe('scrollActiveTabToCenter', () => {
  it('scrolls the nav to centre the aria-current tab', () => {
    const scrollTo = vi.fn();
    const tab = document.createElement('a');
    tab.setAttribute('aria-current', 'page');
    const nav = document.createElement('nav');
    nav.append(tab);
    Object.defineProperty(nav, 'scrollLeft', { value: 0, writable: true });
    Object.defineProperty(nav, 'scrollTo', { value: scrollTo });
    nav.getBoundingClientRect = () =>
      ({ left: 0, width: 200, top: 0, height: 40, right: 200, bottom: 40, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
    tab.getBoundingClientRect = () =>
      ({ left: 160, width: 40, top: 0, height: 40, right: 200, bottom: 40, x: 160, y: 0, toJSON: () => ({}) }) as DOMRect;

    scrollActiveTabToCenter(nav, 'auto');
    expect(scrollTo).toHaveBeenCalledWith({ left: 80, behavior: 'auto' });
  });
});
