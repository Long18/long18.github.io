import { Group, PerspectiveCamera, Scene } from 'three';
import { describe, expect, it } from 'vitest';

import { createDisposalTracker } from '../../../src/engine/stages/disposal-tracker';
import { createPressStartView } from '../../../src/engine/stages/press-start';
import { armPressStartDemo } from '../../../src/engine/stages/press-start/press-start-front';

const hex = '#334455';

describe('press-start hand layering', () => {
  it('keeps the hand behind the loading frost and moves it in front once the gate arms', async () => {
    const view = createPressStartView();
    const root = new Group();
    const tracker = createDisposalTracker();
    await view.build(
      {
        root,
        camera: new PerspectiveCamera(30, 16 / 9, 0.1, 100),
        tier: 'high',
        reducedMotion: true,
        narrow: false,
        palette: {
          ink: hex, inkRaised: hex, paper: hex, paperSunk: hex,
          accentSoft: hex, accent: hex, accentStrong: hex, signal: hex,
        },
        tracker,
        subjectFrameDistance: { value: 5 },
      },
      tracker.signal,
    );
    const front = new Scene();
    view.mountFront(front);
    view.enter();
    view.update(1 / 60, 0);
    const hand = view.subject!() as Group;
    expect(hand.parent).toBe(root);

    armPressStartDemo();
    view.update(1 / 60, 0);
    expect(hand.parent).toBe(front);
    expect(hand.userData.stageId).toBe('press-start');
    view.teardown();
  });
});
