import { describe, expect, it } from 'vitest';
import { Group, PerspectiveCamera } from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { getPlayerConfig } from '../../../../src/engine/stages/player/player-config';
import { buildPlayerCoinRingSubject } from '../../../../src/engine/stages/player/subjects/player-coin-ring-subject';
import type { StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';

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

describe('buildPlayerCoinRingSubject', () => {
  it('shows coins between pop and hide beats', () => {
    const ctx: StageContext = {
      root: new Group(),
      camera: new PerspectiveCamera(30, 16 / 9, 0.1, 100),
      tier: 'high',
      reducedMotion: true,
      narrow: false,
      palette,
      tracker: createDisposalTracker(),
      subjectFrameDistance: { value: 5 },
    };
    const ring = buildPlayerCoinRingSubject(ctx, getPlayerConfig('high'));
    ring.pose({ progress: 0.12, meetX: 0, meetY: 0, unit: 6, orbitAngle: 0 });
    expect(ring.pickables().some((c) => c.visible)).toBe(true);
    ring.pose({ progress: 0.5, meetX: 0, meetY: 0, unit: 6, orbitAngle: 0 });
    expect(ring.pickables().every((c) => !c.visible)).toBe(true);
  });
});