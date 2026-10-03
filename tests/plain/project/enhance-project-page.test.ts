import { describe, expect, it } from 'vitest';

import { shouldAdvanceCarousel } from '../../../src/plain/project/enhance/carousel';
import { shouldStartMover } from '../../../src/plain/project/enhance/movers';
describe('project page enhancer helpers', () => {
  it('waits for play under reduced motion', () => {
    expect(
      shouldStartMover({
        reduced: true,
        saveData: false,
        intersecting: true,
        userPaused: false,
      }),
    ).toBe(false);
  });

  it('waits for play under data saver', () => {
    expect(
      shouldStartMover({
        reduced: false,
        saveData: true,
        intersecting: true,
        userPaused: false,
      }),
    ).toBe(false);
  });

  it('pauses carousel advance while focused or hovered', () => {
    expect(
      shouldAdvanceCarousel({
        reduced: false,
        inView: true,
        held: true,
        hidden: false,
      }),
    ).toBe(false);
  });

});