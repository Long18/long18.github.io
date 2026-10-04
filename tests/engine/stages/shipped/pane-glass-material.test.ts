import { describe, expect, it } from 'vitest';
import { DoubleSide, Group, PerspectiveCamera } from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import {
  createPaneGlassMaterial,
} from '../../../../src/engine/stages/shipped/subjects/pane-glass-material';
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
  const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 100);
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

describe('createPaneGlassMaterial', () => {
  it('builds a double-sided shader with Port rim and tint uniforms', () => {
    const ctx = makeContext();
    const material = createPaneGlassMaterial(ctx, {
      aspect: 16 / 9,
      seed: 3,
      solidColor: '#224466',
    });

    expect(material.type).toBe('ShaderMaterial');
    expect(material.side).toBe(DoubleSide);
    expect(material.uniforms.uAspect.value).toBeCloseTo(16 / 9);
    expect(material.uniforms.uSeed.value).toBe(3);
    expect(material.uniforms.uOpacity.value).toBe(1);
    expect(material.uniforms.uBright.value).toBe(1);
    expect(material.uniforms.uSolid.value).toBe(1);
  });
});