import { describe, expect, it } from 'vitest';

import { Scroll } from '../../../src/engine/core/scroll';

describe('Scroll release', () => {
  it('lands on the release target within a second instead of easing forever', () => {
    const scroll = new Scroll(500, 0);
    scroll.position = 498.5;
    scroll.target = 498.5;
    scroll.release(500);
    let ms = 0;
    while (scroll.position < 500 && ms < 3000) {
      scroll.step(16);
      ms += 16;
    }
    expect(scroll.position).toBe(500);
    expect(ms).toBeLessThan(1000);
  });
});
