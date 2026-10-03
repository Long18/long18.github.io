import { describe, expect, it, vi } from 'vitest';
import { Group, Mesh, PerspectiveCamera, Texture } from 'three';

import type { AssetTextureId } from '../../../../src/engine/assets/asset-urls';
import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createExploreView } from '../../../../src/engine/stages/explore';
import { TOWN_MAP_KIND } from '../../../../src/engine/stages/explore/subjects/town-map-subject';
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

function mapKind(root: Group): string | undefined {
  let kind: string | undefined;
  root.traverse((object) => {
    if (object.userData.mapKind) kind = object.userData.mapKind;
  });
  return kind;
}

function districtMeshCount(root: Group): number {
  const mapGroup = root.children[0] as Group | undefined;
  const content = mapGroup?.children[0] as Group | undefined;
  if (!content) return 0;
  let districts = 0;
  const base = content.children[0];
  for (const child of content.children) {
    if (child === base) continue;
    if (child.type === 'Group') continue;
    const mesh = child as Mesh;
    if (mesh.isMesh && mesh.geometry?.type === 'PlaneGeometry') districts += 1;
  }
  return districts;
}

describe('createExploreView assets', () => {
  it('uses town-map texture when assets resolve', async () => {
    const { ctx } = makeContext(fakeAssets());
    const view = createExploreView();
    await view.build(ctx, ctx.tracker.signal);

    expect(mapKind(ctx.root)).toBe(TOWN_MAP_KIND);
    expect(districtMeshCount(ctx.root)).toBe(0);

    view.teardown();
  });

  it('falls back to primitive districts when load rejects', async () => {
    const { ctx } = makeContext(fakeAssets('town-map'));
    const view = createExploreView();
    await view.build(ctx, ctx.tracker.signal);

    expect(mapKind(ctx.root)).toBeUndefined();
    expect(districtMeshCount(ctx.root)).toBeGreaterThan(0);

    view.teardown();
  });

  it('teardown releases tracked assets', async () => {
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

    const view = createExploreView();
    await view.build(ctx, ctx.tracker.signal);
    expect(disposeSpies.length).toBeGreaterThan(0);
    view.teardown();
    ctx.tracker.release();
    expect(disposeSpies.every((spy) => spy.mock.calls.length === 1)).toBe(true);
  });
});