import { describe, expect, it, vi } from 'vitest';
import {
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  SRGBColorSpace,
  Texture,
} from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { exploreConfigBase } from '../../../../src/engine/stages/explore/explore-config';
import { buildTownMapSubject } from '../../../../src/engine/stages/explore/subjects/town-map-subject';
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

function makeContext(): StageContext {
  const root = new Group();
  const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 200);
  const tracker = createDisposalTracker();
  const tex = new Texture();
  tex.image = { width: 1024, height: 576 };
  const assets: StageAssets = {
    model: vi.fn().mockRejectedValue(new Error('no model')),
    texture: vi.fn().mockResolvedValue(tex),
  };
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

describe('buildTownMapSubject', () => {
  it('loads the map in sRGB without tone mapping', async () => {
    const ctx = makeContext();
    const subject = await buildTownMapSubject(ctx, exploreConfigBase);

    let mapMat: MeshBasicMaterial | undefined;
    let loadedTex: Texture | undefined;
    subject.group.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mat = mesh.material as MeshBasicMaterial;
      if (mat.map) {
        mapMat = mat;
        loadedTex = mat.map ?? undefined;
      }
    });

    expect(loadedTex?.colorSpace).toBe(SRGBColorSpace);
    expect(mapMat?.toneMapped).toBe(false);
  });
});