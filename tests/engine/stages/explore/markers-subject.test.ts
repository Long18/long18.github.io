import { describe, expect, it } from 'vitest';
import { Group, Mesh, MeshBasicMaterial, PerspectiveCamera } from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { exploreConfigBase } from '../../../../src/engine/stages/explore/explore-config';
import { exploreViewDataDefault } from '../../../../src/engine/stages/explore/explore-data';
import { buildMarkersSubject } from '../../../../src/engine/stages/explore/subjects/markers-subject';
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
  const root = new Group();
  const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 200);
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
  };
}

describe('buildMarkersSubject', () => {
  it('uses basic materials for halo and accent core', () => {
    const ctx = makeContext();
    const subject = buildMarkersSubject(
      ctx,
      exploreConfigBase,
      exploreViewDataDefault.markers,
      16,
      10,
    );

    const materials: MeshBasicMaterial[] = [];
    subject.group.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material;
      if (mat instanceof MeshBasicMaterial) materials.push(mat);
    });

    expect(materials.length).toBeGreaterThan(0);
    expect(materials.every((mat) => mat.type === 'MeshBasicMaterial')).toBe(true);
    const halo = materials.find((mat) => mat.opacity === 0.7);
    const core = materials.find((mat) => mat.color.getHexString() === 'ffd54f');
    expect(halo).toBeDefined();
    expect(core).toBeDefined();
  });

  it('scales markers to Port per-pixel size at 800px height', () => {
    const ctx = makeContext();
    const subject = buildMarkersSubject(
      ctx,
      exploreConfigBase,
      exploreViewDataDefault.markers,
      16,
      10,
    );
    const perPixel = (2 * exploreConfigBase.map.viewHalfHeight) / 800;
    subject.pose({ screenScale: perPixel });
    const marker = subject.group.children[0] as Group;
    const expected = exploreConfigBase.markers.haloScreenPx * perPixel;
    expect(marker.scale.x).toBeCloseTo(expected, 3);
  });
});