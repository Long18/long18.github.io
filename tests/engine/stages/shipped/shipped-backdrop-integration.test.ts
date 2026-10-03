import { describe, expect, it } from 'vitest';
import { Box3, Group, Mesh, PerspectiveCamera, Vector3 } from 'three';

import { applyCamera } from '../../../../src/engine/camera/apply-camera';
import { DEFAULT_CAP_FOV } from '../../../../src/engine/camera/camera-config';
import { fovFor } from '../../../../src/engine/camera/framing';
import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createShippedView } from '../../../../src/engine/stages/shipped';
import { SHIPPED_BACKDROP_ART_KIND } from '../../../../src/engine/stages/shipped/subjects/backdrop-art-subject';
import type { StageAssets, StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';
import { Texture } from 'three';

const palette: StagePalette = {
  ink: '#0a0a12',
  inkRaised: '#14141f',
  paper: '#e8e0d0',
  paperSunk: '#cfc5b6',
  accentSoft: '#f0d56a',
  accent: '#e8c547',
  accentStrong: '#d4a832',
  signal: '#7eb8ff',
};

const assets: StageAssets = {
  model: async () => new Group(),
  texture: async () => {
    const tex = new Texture();
    tex.image = { width: 1280, height: 720 };
    return tex;
  },
};

function findBackdropMesh(root: Group): Mesh {
  let found: Mesh | undefined;
  root.traverse((node) => {
    if (found) return;
    const parent = node.parent as Group | null;
    if (parent?.userData.shippedBackdropKind === SHIPPED_BACKDROP_ART_KIND && node instanceof Mesh) {
      found = node;
    }
  });
  if (!found) throw new Error('backdrop mesh missing');
  return found;
}

describe('shipped art backdrop integration', () => {
  it.each([
    [1280 / 800, 0],
    [375 / 812, 0],
  ])('covers the viewport NDC at aspect %s scrub %s', async (aspect, scrubT) => {
    const root = new Group();
    const camera = new PerspectiveCamera(30, aspect, 0.1, 500);
    const tracker = createDisposalTracker();
    const ctx: StageContext = {
      root,
      camera,
      tier: 'high',
      reducedMotion: true,
      narrow: aspect < 1,
      palette,
      tracker,
      subjectFrameDistance: { value: 5 },
      assets,
    };
    const view = createShippedView();
    await view.build(ctx, tracker.signal);
    const stageCam = view.camera!;
    const fov = fovFor({
      designAspect: stageCam.designAspect,
      designFov: stageCam.designFov,
      aspect,
      capFov: DEFAULT_CAP_FOV,
    });
    applyCamera(camera, {
      path: stageCam.path,
      t: scrubT,
      rigOffset: { x: 0, y: 0 },
      influence: 1,
      zoom: 0,
      fov,
    });
    view.enter();
    view.scrub(scrubT);

    root.updateMatrixWorld(true);
    const mesh = findBackdropMesh(root);
    const box = new Box3().setFromObject(mesh);
    const corners = [
      new Vector3(box.min.x, box.min.y, box.min.z),
      new Vector3(box.min.x, box.max.y, box.min.z),
      new Vector3(box.max.x, box.min.y, box.min.z),
      new Vector3(box.max.x, box.max.y, box.min.z),
    ];
  const ndcY = corners.map((c) => c.clone().project(camera).y);
    expect(Math.max(...ndcY)).toBeGreaterThanOrEqual(0.98);
    expect(Math.min(...ndcY)).toBeLessThanOrEqual(-0.98);

    view.teardown();
    tracker.release();
  });
});