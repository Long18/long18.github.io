import { describe, expect, it, vi } from 'vitest';
import {
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Texture,
} from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createPlayerView } from '../../../../src/engine/stages/player';
import { buildBackdropModelSubject } from '../../../../src/engine/stages/player/subjects/backdrop-model-subject';
import { buildHandsModelSubject } from '../../../../src/engine/stages/player/subjects/hands-model-subject';
import { buildKnightModelSubject } from '../../../../src/engine/stages/player/subjects/knight-model-subject';
import { getPlayerConfig } from '../../../../src/engine/stages/player/player-config';
import type { StageAssets, StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';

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

function makeContext(assets?: StageAssets): StageContext {
  const root = new Group();
  const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 100);
  camera.position.set(0, 0, 8);
  const tracker = createDisposalTracker();
  return {
    root,
    camera,
    tier: 'high',
    reducedMotion: true,
    narrow: false,
    palette,
    tracker,
    subjectFrameDistance: { value: 5 },
    assets,
  };
}

function fakeAssets(fail?: 'hand' | 'knight' | 'hexagon' | 'texture'): StageAssets {
  return {
    model: (id) => {
      if (fail === id) return Promise.reject(new Error(`load ${id}`));
      const group = new Group();
      group.name = id;
      if (id === 'hexagon') {
        const tile = new Mesh(
          new BoxGeometry(1, 0.1, 1),
          new MeshBasicMaterial(),
        );
        tile.name = 'hex_grass';
        group.add(tile);
      }
      return Promise.resolve(group);
    },
    texture: () => {
      if (fail === 'texture') return Promise.reject(new Error('load texture'));
      const tex = new Texture();
      tex.image = { width: 160, height: 90 };
      return Promise.resolve(tex);
    },
  };
}

describe('player asset subjects', () => {
  it('model subjects load when assets exist', async () => {
    const model = vi.fn(fakeAssets().model);
    const texture = vi.fn(fakeAssets().texture);
    const ctx = makeContext({ model, texture });
    const config = getPlayerConfig('high');

    const backdrop = await buildBackdropModelSubject(ctx);
    const hands = await buildHandsModelSubject(ctx, config);
    const knight = await buildKnightModelSubject(ctx, config);

    expect(texture).toHaveBeenCalledTimes(4);
    expect(model).toHaveBeenCalledWith('hand');
    expect(model).toHaveBeenCalledWith('knight');
    expect(model).toHaveBeenCalledWith('hexagon');
    expect(backdrop.group.children.length).toBe(4);
    expect(hands.group.children.length).toBe(2);
    expect(knight.group.children.length).toBe(1);

    ctx.root.add(backdrop.group, hands.group, knight.group);
    const dispose = vi.spyOn(ctx.tracker, 'release');
    ctx.tracker.release();
    expect(dispose).toHaveBeenCalled();
  });

  it('view uses primitives when assets are absent', async () => {
    const { ctx } = { ctx: makeContext() };
    const view = createPlayerView();
    await view.build(ctx, ctx.tracker.signal);
    let meshCount = 0;
    ctx.root.traverse((node) => {
      if ((node as Mesh).isMesh) meshCount += 1;
    });
    expect(meshCount).toBeGreaterThan(5);
    view.teardown();
  });

  it('view falls back per subject when a model load rejects', async () => {
    const model = vi.fn(fakeAssets('hand').model);
    const ctx = makeContext({ model, texture: fakeAssets().texture });
    const view = createPlayerView();
    await view.build(ctx, ctx.tracker.signal);
    let boxes = 0;
    ctx.root.traverse((node) => {
      const mesh = node as Mesh;
      if (!mesh.isMesh || !mesh.geometry) return;
      if (mesh.geometry.type === 'BoxGeometry') boxes += 1;
    });
    expect(boxes).toBeGreaterThan(0);
    expect(model).toHaveBeenCalled();
    view.teardown();
  });
});