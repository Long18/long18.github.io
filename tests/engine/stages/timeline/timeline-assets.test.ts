import { describe, expect, it, vi } from 'vitest';
import { Group, InstancedMesh, Mesh, PerspectiveCamera, ShaderMaterial, Texture } from 'three';

import type { AssetTextureId } from '../../../../src/engine/assets/asset-urls';
import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createTimelineView } from '../../../../src/engine/stages/timeline';
import { CLOUDS_ATLAS_KIND } from '../../../../src/engine/stages/timeline/subjects/clouds-atlas-subject';
import { TOWN_MAP_KIND } from '../../../../src/engine/stages/timeline/subjects/town-map-subject';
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

function stubTexture(): Texture {
  const tex = new Texture();
  tex.image = { width: 1920, height: 1080 };
  return tex;
}

function makeContext(assets?: StageAssets): { ctx: StageContext; root: Group } {
  const root = new Group();
  const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 200);
  const tracker = createDisposalTracker();
  const ctx: StageContext = {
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
  return { ctx, root };
}

function fakeAssets(reject?: AssetTextureId): StageAssets {
  return {
    model: vi.fn().mockRejectedValue(new Error('no model')),
    texture: vi.fn((id: AssetTextureId) => {
      if (reject === id) return Promise.reject(new Error(`reject ${id}`));
      return Promise.resolve(stubTexture());
    }),
  };
}

function userDataKind(root: Group, key: string): string | undefined {
  let value: string | undefined;
  root.traverse((object) => {
    if (object.userData[key]) value = object.userData[key];
  });
  return value;
}

function usesShaderClouds(root: Group): boolean {
  let shader = false;
  root.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    if (mesh.material instanceof ShaderMaterial) shader = true;
  });
  return shader;
}

describe('createTimelineView assets', () => {
  it('uses atlas clouds and town map when assets resolve', async () => {
    const { ctx } = makeContext(fakeAssets());
    const view = createTimelineView();
    await view.build(ctx, ctx.tracker.signal);

    expect(userDataKind(ctx.root, 'cloudKind')).toBe(CLOUDS_ATLAS_KIND);
    expect(userDataKind(ctx.root, 'mapKind')).toBe(TOWN_MAP_KIND);
    expect(usesShaderClouds(ctx.root)).toBe(true);

    let clouds: InstancedMesh | undefined;
    ctx.root.traverse((object) => {
      if (object instanceof InstancedMesh) clouds = object;
    });
    expect(clouds?.geometry.getAttribute('aCell')).toBeDefined();

    view.teardown();
  });

  it('falls back to primitives when texture load rejects', async () => {
    const mapCtx = makeContext(fakeAssets('town-map'));
    const mapView = createTimelineView();
    await mapView.build(mapCtx.ctx, mapCtx.ctx.tracker.signal);
    expect(userDataKind(mapCtx.root, 'mapKind')).toBeUndefined();
    expect(userDataKind(mapCtx.root, 'cloudKind')).toBe(CLOUDS_ATLAS_KIND);
    mapView.teardown();

    const cloudCtx = makeContext(fakeAssets('clouds-atlas'));
    const cloudView = createTimelineView();
    await cloudView.build(cloudCtx.ctx, cloudCtx.ctx.tracker.signal);
    expect(userDataKind(cloudCtx.root, 'cloudKind')).toBeUndefined();
    expect(usesShaderClouds(cloudCtx.root)).toBe(false);
    cloudView.teardown();
  });

  it('tracker.release disposes asset-backed build', async () => {
    const { ctx } = makeContext(fakeAssets());
    const disposeSpies: Array<{ mock: { calls: unknown[] } }> = [];
    const baseTrack = ctx.tracker.track.bind(ctx.tracker);
    ctx.tracker.track = <T extends { dispose: () => void }>(d: T): T => {
      disposeSpies.push(
        vi.spyOn(d as { dispose: () => void }, 'dispose') as {
          mock: { calls: unknown[] };
        },
      );
      return baseTrack(d);
    };

    const view = createTimelineView();
    await view.build(ctx, ctx.tracker.signal);
    expect(disposeSpies.length).toBeGreaterThan(0);
    view.teardown();
    ctx.tracker.release();
    expect(disposeSpies.every((spy) => spy.mock.calls.length === 1)).toBe(true);
  });
});