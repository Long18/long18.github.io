import { describe, expect, it, vi } from 'vitest';
import { Group, Mesh, PerspectiveCamera, ShaderMaterial, Texture } from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createShippedView } from '../../../../src/engine/stages/shipped';
import { getShippedConfig } from '../../../../src/engine/stages/shipped/shipped-config';
import {
  buildShippedBackdropArtSubject,
  SHIPPED_BACKDROP_ART_KIND,
} from '../../../../src/engine/stages/shipped/subjects/backdrop-art-subject';
import {
  buildPaneArtSubject,
  SHIPPED_PANE_ART_KIND,
} from '../../../../src/engine/stages/shipped/subjects/pane-art-subject';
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

function fakeAssets(fail?: 'backdrop' | 'pane'): StageAssets {
  return {
    model: async () => new Group(),
    texture: (id) => {
      if (fail === 'backdrop' && id === 's2-backdrop') {
        return Promise.reject(new Error('load backdrop'));
      }
      if (fail === 'pane' && id.startsWith('s2-pane')) {
        return Promise.reject(new Error('load pane'));
      }
      const tex = new Texture();
      tex.image = { width: 640, height: 480 };
      return Promise.resolve(tex);
    },
  };
}

describe('shipped asset subjects', () => {
  it('texture subjects load when assets exist', async () => {
    const texture = vi.fn(fakeAssets().texture);
    const ctx = makeContext({ model: fakeAssets().model, texture });
    const config = getShippedConfig('high');
    const colors = [palette.inkRaised, palette.signal, palette.accent];

    const backdrop = await buildShippedBackdropArtSubject(ctx);
    const panes = await buildPaneArtSubject(ctx, config, colors);

    expect(texture).toHaveBeenCalledWith('s2-backdrop');
    expect(texture).toHaveBeenCalledWith('s2-pane-heroic-defense');
    expect(texture).toHaveBeenCalledWith('s2-pane-ice-breaking-battle');
    expect(texture).toHaveBeenCalledWith('s2-pane-melody-connect');
    expect(backdrop.group.userData.shippedBackdropKind).toBe(SHIPPED_BACKDROP_ART_KIND);
    expect(panes.group.userData.shippedPaneKind).toBe(SHIPPED_PANE_ART_KIND);

    let mapped = 0;
    ctx.root.add(backdrop.group, panes.group);
    for (let i = 0; i < 3; i += 1) {
      panes.group.traverse((node) => {
        const mesh = node as Mesh;
        if (!mesh.isMesh || mesh.name !== `pane-${i}`) return;
        const mat = mesh.material as ShaderMaterial;
        if ((mat.uniforms.uSolid?.value as number) < 0.5) mapped += 1;
      });
    }
    expect(mapped).toBe(3);

    const release = vi.spyOn(ctx.tracker, 'release');
    ctx.tracker.release();
    expect(release).toHaveBeenCalled();
  });

  it('view uses primitives when assets are absent', async () => {
    const ctx = makeContext();
    const view = createShippedView();
    await view.build(ctx, ctx.tracker.signal);
    let meshCount = 0;
    ctx.root.traverse((node) => {
      if ((node as Mesh).isMesh) meshCount += 1;
    });
    expect(meshCount).toBeGreaterThan(5);
    view.teardown();
  });

  it('view falls back when texture load rejects', async () => {
    const texture = vi.fn(fakeAssets('pane').texture);
    const ctx = makeContext({ model: fakeAssets().model, texture });
    const view = createShippedView();
    await view.build(ctx, ctx.tracker.signal);
    let backdropKind: string | undefined;
    let paneKind: string | undefined;
    ctx.root.traverse((node) => {
      if (node.userData.shippedBackdropKind) backdropKind = node.userData.shippedBackdropKind;
      if (node.userData.shippedPaneKind) paneKind = node.userData.shippedPaneKind;
    });
    expect(backdropKind).toBe(SHIPPED_BACKDROP_ART_KIND);
    expect(paneKind).toBeUndefined();
    expect(texture).toHaveBeenCalled();
    view.teardown();
  });
});