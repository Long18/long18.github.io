import {
  BoxGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  type Texture,
} from 'three';
import { describe, expect, it, vi } from 'vitest';

import { trackSceneDisposables } from '../../../src/engine/stages/track-scene-disposables';
import { createDisposalTracker } from '../../../src/engine/stages/disposal-tracker';
import type { StageContext } from '../../../src/engine/stages/stage-context';

function stageCtx(): StageContext {
  const tracker = createDisposalTracker();
  return {
    root: new Group(),
    camera: new PerspectiveCamera(),
    tier: 'high',
    reducedMotion: true,
    narrow: false,
    tracker,
    subjectFrameDistance: { value: 5 },
    palette: {
      ink: '#111',
      inkRaised: '#222',
      paper: '#eee',
      paperSunk: '#ddd',
      accentSoft: '#aaa',
      accent: '#888',
      accentStrong: '#666',
      signal: '#f00',
    },
  };
}

describe('trackSceneDisposables', () => {
  it('tracks geometry and single-material meshes', () => {
    const ctx = stageCtx();
    const trackSpy = vi.spyOn(ctx.tracker, 'track');
    const geo = new BoxGeometry(1, 1, 1);
    const mat = new MeshStandardMaterial();
    const mesh = new Mesh(geo, mat);
    const root = new Group();
    root.add(mesh);

    trackSceneDisposables(ctx, root);

    expect(trackSpy).toHaveBeenCalledWith(geo);
    expect(trackSpy).toHaveBeenCalledWith(mat);
  });

  it('tracks each material in a multi-material mesh', () => {
    const ctx = stageCtx();
    const trackSpy = vi.spyOn(ctx.tracker, 'track');
    const matA = new MeshStandardMaterial({ color: 0xff0000 });
    const matB = new MeshStandardMaterial({ color: 0x00ff00 });
    const mesh = new Mesh(new BoxGeometry(1, 1, 1), [matA, matB]);
    const root = new Group();
    root.add(mesh);

    trackSceneDisposables(ctx, root);

    expect(trackSpy).toHaveBeenCalledWith(matA);
    expect(trackSpy).toHaveBeenCalledWith(matB);
  });

  it('tracks material textures once when shared', () => {
    const ctx = stageCtx();
    const trackSpy = vi.spyOn(ctx.tracker, 'track');
    const shared = { dispose: vi.fn() } as unknown as Texture;
    const matA = new MeshStandardMaterial({ map: shared });
    const matB = new MeshStandardMaterial({ map: shared, normalMap: shared });
    const root = new Group();
    root.add(new Mesh(new BoxGeometry(1, 1, 1), matA));
    root.add(new Mesh(new BoxGeometry(1, 1, 1), matB));

    trackSceneDisposables(ctx, root);

    const textureTracks = trackSpy.mock.calls.filter(([arg]) => arg === shared);
    expect(textureTracks).toHaveLength(1);
    expect(trackSpy).toHaveBeenCalledWith(shared);
  });
});