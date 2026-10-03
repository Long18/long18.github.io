/* eslint-disable @typescript-eslint/ban-ts-comment -- read meshopt GLB from public/ */
// @ts-nocheck
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { Group, PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';

import { loadModel } from '../../../../src/engine/assets/model-loader';
import { createLoadingState } from '../../../../src/engine/core/loading/loading-state';
import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { getPlayerConfig, playerCamera } from '../../../../src/engine/stages/player/player-config';
import { layoutFrame } from '../../../../src/engine/stages/player/player-view-pose';
import { playerHandWorldLength } from '../../../../src/engine/stages/player/player-hand-placement';
import { buildHandCurlRig } from '../../../../src/engine/stages/player/subjects/hand-curl-rig';
import { buildHandsModelSubject } from '../../../../src/engine/stages/player/subjects/hands-model-subject';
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

async function loadHandBuffer(): Promise<ArrayBuffer> {
  if (typeof globalThis.self === 'undefined') {
    Object.defineProperty(globalThis, 'self', { value: globalThis });
  }
  const file = readFileSync(join(process.cwd(), 'public/models/godot-xr-hand.glb'));
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
}

describe('Stage 1 player hand framing', () => {
  it('camera opts out of DOM subject-slot cropping like Port player.js', () => {
    expect(playerCamera.frameSubject).toBe(false);
  });

  it('layoutFrame shrinks when a view offset crops the frustum', () => {
    const full = new PerspectiveCamera(30, 1280 / 800, 0.1, 100);
    const cropped = new PerspectiveCamera(30, 1280 / 800, 0.1, 100);
    cropped.setViewOffset(1280, 800, 640, 0, 640, 800);
    const a = layoutFrame(full);
    const b = layoutFrame(cropped);
    expect(b.w).toBeCloseTo(a.w * 0.5, 4);
    expect(b.h).toBeCloseTo(a.h, 4);
  });

  it('rig wristReach matches Port placement share on godot-xr-hand', async () => {
    const loading = createLoadingState();
    const model = await loadModel('hand', { loading, group: 'critical' }, { loadBuffer: loadHandBuffer });
    const rig = buildHandCurlRig(model, 'player');
    expect(rig).not.toBeNull();
    expect(rig!.wristReach).toBeGreaterThan(0.35);
    expect(rig!.wristReach).toBeLessThan(0.55);
  });

  it('poses model hands past the horizontal midline at full tip gap', async () => {
    const tracker = createDisposalTracker();
    const root = new Group();
    const camera = new PerspectiveCamera(30, 1280 / 800, 0.1, 100);
    const loading = createLoadingState();
    const master = await loadModel('hand', { loading, group: 'critical' }, { loadBuffer: loadHandBuffer });
    const config = getPlayerConfig('high');
    const ctx: StageContext = {
      root,
      camera,
      tier: 'high',
      reducedMotion: true,
      narrow: false,
      palette,
      tracker,
      subjectFrameDistance: { value: 7 },
      assets: {
        model: async () => master,
        texture: async () => {
          throw new Error('unused');
        },
      },
    };
    const hands = await buildHandsModelSubject(ctx, config);
    const frame = layoutFrame(camera);
    const meetX = config.hands.meet[0] * frame.w * frame.wide;
    hands.pose({
      closeness: 0,
      meetX,
      meetY: config.hands.meet[1] * frame.h,
      unit: frame.unit,
      viewW: frame.w,
      bobL: 0,
      bobR: 0,
      bobLiftL: 0,
      bobLiftR: 0,
      curl: 0.14,
    });
    root.add(hands.group);
    hands.group.updateMatrixWorld(true);
    let leftX = 0;
    hands.group.traverse((node) => {
      if ((node as Group).userData.pickId === 'hand-left') leftX = node.position.x;
    });
    expect(leftX).toBeLessThan(-frame.w * 0.25);
    expect(playerHandWorldLength(config.hands.handLenShare, frame.unit)).toBeGreaterThan(0.8);
  });
});