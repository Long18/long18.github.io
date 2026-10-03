import { describe, expect, it, vi } from 'vitest';
import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PerspectiveCamera } from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { getStackConfig } from '../../../../src/engine/stages/stack/stack-config';
import { stackTestCoins } from '../../../../src/engine/stages/stack/stack-data';
import { buildCoinRingSubject } from '../../../../src/engine/stages/stack/subjects/coin-ring-subject';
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

function makeContext(): StageContext {
  return {
    root: new Group(),
    camera: new PerspectiveCamera(30, 16 / 9, 0.1, 100),
    tier: 'high',
    reducedMotion: true,
    narrow: false,
    palette,
    tracker: createDisposalTracker(),
    subjectFrameDistance: { value: 5 },
  };
}

function coinFaceTextures(root: Group): CanvasTexture[] {
  const out = new Set<CanvasTexture>();
  root.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      const basic = mat as MeshBasicMaterial;
      if (basic.map instanceof CanvasTexture) out.add(basic.map);
    }
  });
  return [...out];
}

describe('buildCoinRingSubject', () => {
  it('lifts the hovered coin scale', () => {
    const ctx = makeContext();
    const config = getStackConfig('high');
    const subject = buildCoinRingSubject(ctx, config, stackTestCoins);
    subject.pose({
      progress: 0.5,
      coinWindow: config.beats.coins,
      orbitTurn: 0,
      tuck: 0,
      unit: 1,
    });
    const before = subject.pickables()[0]?.scale.x ?? 0;
    subject.setHoverSkillId('unity');
    subject.pose({
      progress: 0.5,
      coinWindow: config.beats.coins,
      orbitTurn: 0,
      tuck: 0,
      unit: 1,
    });
    const after = subject.pickables()[0]?.scale.x ?? 0;
    expect(after).toBeGreaterThan(before);
  });

  it('returns a copy from pickables so callers cannot mutate the ring', () => {
    const ctx = makeContext();
    const config = getStackConfig('high');
    const subject = buildCoinRingSubject(ctx, config, stackTestCoins);

    const first = subject.pickables();
    const count = first.length;
    first.push(new Group());
    const second = subject.pickables();
    expect(second).toHaveLength(count);
    expect(second).not.toBe(first);
  });

  it('gives each coin a canvas face texture tracked for disposal', () => {
    const ctx = makeContext();
    const config = getStackConfig('high');
    const subject = buildCoinRingSubject(ctx, config, stackTestCoins);

    const textures = coinFaceTextures(subject.group);
    expect(textures).toHaveLength(stackTestCoins.length);

    const texDispose = vi.spyOn(CanvasTexture.prototype, 'dispose');
    ctx.tracker.release();
    expect(texDispose).toHaveBeenCalled();
    texDispose.mockRestore();
  });
});