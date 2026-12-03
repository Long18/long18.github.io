import { describe, expect, it } from 'vitest';

import { arriveAtExplore, exploreArrivalCount, subscribeExploreArrivals } from '../../../src/engine/stages/explore/explore-reel';

describe('explore arrivals', () => {
  it('counts each arrival at stage 5 and tells listeners, so the card floor reels once per arrival', () => {
    const start = exploreArrivalCount();
    let calls = 0;
    const stop = subscribeExploreArrivals(() => calls++);
    arriveAtExplore();
    arriveAtExplore();
    stop();
    arriveAtExplore();
    expect(exploreArrivalCount()).toBe(start + 3);
    expect(calls).toBe(2);
  });
});
