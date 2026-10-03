import { Group, PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createPlayerView } from '../../../../src/engine/stages/player';
import { getPlayerConfig } from '../../../../src/engine/stages/player/player-config';
import { layoutFrame } from '../../../../src/engine/stages/player/player-view-pose';
import {
  playerHandGroupScale,
  playerHandWorldLength,
  PRIMITIVE_PLAYER_HAND_WRIST_TIP,
} from '../../../../src/engine/stages/player/player-hand-placement';
import type { StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';
import { buildHandsSubject } from '../../../../src/engine/stages/player/subjects/hands-subject';

const palette: StagePalette = {
  ink: '#1a1a1a',
  inkRaised: '#333333',
  paper: '#f5f1e8',
  paperSunk: '#e8e0d0',
  accentSoft: '#ffe8a3',
  accent: '#ffd54f',
  accentStrong: '#f0b429',
  signal: '#e85d04',
};

function handGroups(root: Group): Group[] {
  const hands: Group[] = [];
  root.traverse((node) => {
    const group = node as Group;
    if (group.userData.pickId === 'hand-left' || group.userData.pickId === 'hand-right') {
      hands.push(group);
    }
  });
  return hands;
}

describe('Stage 1 primitive hand viewport scale', () => {
  it('poses primitive hands at Port length divided by wrist-tip stand-in', () => {
    const tracker = createDisposalTracker();
    const root = new Group();
    const camera = new PerspectiveCamera(30, 1280 / 800, 0.1, 100);
    const ctx: StageContext = {
      root,
      camera,
      tier: 'high',
      reducedMotion: true,
      narrow: false,
      palette,
      tracker,
      subjectFrameDistance: { value: 7 },
    };
    const config = getPlayerConfig('high');
    const hands = buildHandsSubject(ctx, config);
    const frame = layoutFrame(camera);
    const worldLen = playerHandWorldLength(config.hands.handLenShare, frame.unit);
    const want = playerHandGroupScale(worldLen, PRIMITIVE_PLAYER_HAND_WRIST_TIP);
    hands.pose({
      closeness: 0.5,
      meetX: config.hands.meet[0] * frame.w * frame.wide,
      meetY: config.hands.meet[1] * frame.h,
      unit: frame.unit,
      viewW: frame.w,
      bobL: 0,
      bobR: 0,
      bobLiftL: 0,
      bobLiftR: 0,
      curl: 0.2,
    });
    root.add(hands.group);
    const [left] = handGroups(root);
    expect(left).toBeDefined();
    expect(Math.abs(left!.scale.x)).toBeCloseTo(want, 4);
    expect(want).toBeGreaterThan(frame.unit * 0.35);
  });

  it('player view end pose uses non-unit hand scale on primitive build', async () => {
    const tracker = createDisposalTracker();
    const root = new Group();
    const camera = new PerspectiveCamera(30, 1280 / 800, 0.1, 100);
    const ctx: StageContext = {
      root,
      camera,
      tier: 'high',
      reducedMotion: true,
      narrow: false,
      palette,
      tracker,
      subjectFrameDistance: { value: 7 },
    };
    const view = createPlayerView();
    await view.build(ctx, tracker.signal);
    view.enter();
    view.scrub(0.55);
    const scales: number[] = [];
    root.traverse((node) => {
      if ((node as Group).userData.pickId === 'hand-left') {
        scales.push(Math.abs(node.scale.x));
      }
    });
    expect(scales[0]).toBeGreaterThan(1);
  });
});