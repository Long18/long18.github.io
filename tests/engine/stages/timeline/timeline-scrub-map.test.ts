import { describe, expect, it, vi } from 'vitest';
import { Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Texture } from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createTimelineView } from '../../../../src/engine/stages/timeline';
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

function makeContext(assets?: StageAssets): StageContext {
  return {
    root: new Group(),
    camera: new PerspectiveCamera(30, 16 / 9, 0.1, 200),
    tier: 'high',
    reducedMotion: false,
    narrow: false,
    palette,
    tracker: createDisposalTracker(),
    subjectFrameDistance: { value: 5 },
    assets,
  };
}

function fakeAssets(): StageAssets {
  return {
    model: vi.fn().mockRejectedValue(new Error('no model')),
    texture: vi.fn().mockResolvedValue(stubTexture()),
  };
}

function mapOpacity(root: Group): number {
  let opacity = 0;
  root.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    const mat = mesh.material as MeshBasicMaterial;
    if (mat.map && typeof mat.opacity === 'number') opacity = mat.opacity;
  });
  return opacity;
}

describe('timeline scrub map', () => {
  it('shows the town map at progress 0 once intro completes', async () => {
    const ctx = makeContext(fakeAssets());
    const view = createTimelineView({ entryCount: 2, entryYears: ['2025 – now', '2022 – 2024'] });
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.update(1.5, 0);
    view.scrub(0);
    expect(mapOpacity(ctx.root)).toBeGreaterThan(0.5);
    view.teardown();
  });

  it('keeps pick landmarks invisible when the town map texture loads', async () => {
    const ctx = makeContext(fakeAssets());
    const view = createTimelineView();
    await view.build(ctx, ctx.tracker.signal);
    let opaqueLandmark = false;
    ctx.root.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh || !mesh.userData.pickId) return;
      const mat = mesh.material as MeshBasicMaterial;
      if (mat.opacity > 0.01) opaqueLandmark = true;
    });
    expect(opaqueLandmark).toBe(false);
    view.teardown();
  });
});