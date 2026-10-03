import { Group, PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import type { StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';
import { createPressStartView } from '../../../../src/engine/stages/press-start';
import { handScaleForViewport, handVisibleHeight } from '../../../../src/engine/stages/press-start/hand-placement';
import { PRIMITIVE_HAND_WRIST_TIP } from '../../../../src/engine/stages/press-start/subjects/hand-subject';

const palette: StagePalette = {
  ink: '#0a0a12',
  inkRaised: '#14141f',
  paper: '#f4efe6',
  paperSunk: '#cfc5b6',
  accentSoft: '#f0d56a',
  accent: '#e8c547',
  accentStrong: '#d4a832',
  signal: '#7eb8ff',
};

function handGroup(root: Group): Group | undefined {
  let hand: Group | undefined;
  root.traverse((node) => {
    if (node.userData.pickId === 'hand') hand = node as Group;
  });
  return hand;
}

describe('press-start hand viewport scale', () => {
  it('was unit scale before framing distance drove pose (regression)', async () => {
    const tracker = createDisposalTracker();
    const root = new Group();
    const camera = new PerspectiveCamera(30, 1280 / 800, 0.1, 100);
  camera.position.set(0, 0.4, 4);
    const distance = 6.1;
    const ctx: StageContext = {
      root,
      camera,
      tier: 'high',
      reducedMotion: true,
      narrow: false,
      palette,
      tracker,
      subjectFrameDistance: { value: distance },
    };
    const view = createPressStartView();
    await view.build(ctx, tracker.signal);
    view.enter();
    view.scrub(0.35);
    view.update(0, 0);
    const hand = handGroup(root)!;
    const visible = handVisibleHeight(distance, camera.fov);
    const want = handScaleForViewport(visible, PRIMITIVE_HAND_WRIST_TIP);
    expect(hand.scale.x).toBeCloseTo(want, 4);
    expect(hand.scale.x).toBeGreaterThan(1.2);
  });
});