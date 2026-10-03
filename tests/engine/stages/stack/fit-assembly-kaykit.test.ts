/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { Group, Mesh, Scene, Vector3 } from 'three';

import { loadModel, resetModelLoaderCacheForTests } from '../../../../src/engine/assets/model-loader';
import { createLoadingState } from '../../../../src/engine/core/loading/loading-state';
import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { getStackConfig } from '../../../../src/engine/stages/stack/stack-config';
import { fitAssembly, measureAssemblyBounds } from '../../../../src/engine/stages/stack/fit-assembly';
import { buildWorkshopModelSubject } from '../../../../src/engine/stages/stack/subjects/workshop-model-subject';
import { WORKSHOP_MODEL_KIND } from '../../../../src/engine/stages/stack/subjects/workshop-model-subject';
import type { StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';

const palette: StagePalette = {
  ink: '#0a0a12',
  inkRaised: '#14141f',
  paper: '#f4efe6',
  paperSunk: '#cfc5b6',
  accentSoft: '#f0d56a',
  accent: '#e8c547',
  accentStrong: '#d4a832',
  signal: '#7eb8ff',
};

async function loadKaykitHex(): Promise<Group> {
  if (typeof globalThis.self === 'undefined') {
    Object.defineProperty(globalThis, 'self', { value: globalThis });
  }
  const loading = createLoadingState();
  const file = readFileSync(join(process.cwd(), 'public/models/kaykit-hexagon.glb'));
  const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  return loadModel(
    'hexagon',
    { loading, group: 'critical' },
    { loadBuffer: async () => buffer },
  );
}

function assertFiniteScales(root: Group): void {
  root.traverse((node) => {
    expect(Number.isFinite(node.scale.x), `${node.type} scale.x`).toBe(true);
    expect(Number.isFinite(node.scale.y), `${node.type} scale.y`).toBe(true);
    expect(Number.isFinite(node.scale.z), `${node.type} scale.z`).toBe(true);
  });
}

describe('KayKit fitAssembly', () => {
  beforeEach(() => {
    resetModelLoaderCacheForTests();
  });

  it('measures KayKit grass bounds after clearing stale geometry bounding boxes', async () => {
    const hexRoot = await loadKaykitHex();
    const grass = hexRoot.getObjectByName('hex_grass');
    expect(grass).toBeDefined();
    const piece = grass!.clone(true);
    piece.traverse((node) => {
      const mesh = node as Mesh;
      if (mesh.isMesh && mesh.geometry) mesh.geometry.boundingBox = null;
    });
    const measured = measureAssemblyBounds(piece);
    expect(measured.radius).toBeGreaterThan(0.05);
    expect(Number.isFinite(measured.center.x)).toBe(true);
  });

  it('fits the workshop assembly with finite holder scale and visible group', async () => {
    const tracker = createDisposalTracker();
    const ctx: StageContext = {
      root: new Group(),
      camera: { aspect: 1.6 } as never,
      tier: 'high',
      reducedMotion: true,
      narrow: false,
      palette,
      tracker,
      subjectFrameDistance: { value: 5 },
      assets: { model: loadKaykitHex, texture: async () => { throw new Error('t'); } },
    };

    const subject = await buildWorkshopModelSubject(ctx, getStackConfig('high'));
    expect(subject.group.userData.workshopKind).toBe(WORKSHOP_MODEL_KIND);
    expect(subject.group.visible).toBe(true);

    expect(subject.group.scale.x).toBeGreaterThan(0);
    assertFiniteScales(subject.group);

    const scene = new Scene();
    scene.add(ctx.root);
    ctx.root.add(subject.group);
    subject.group.updateWorldMatrix(true, true);

    let meshCount = 0;
    subject.group.traverse((node) => {
      const mesh = node as Mesh;
      if (!mesh.isMesh) return;
      meshCount += 1;
      const wp = new Vector3();
      mesh.getWorldPosition(wp);
      expect(Number.isFinite(wp.x)).toBe(true);
      expect(Number.isFinite(wp.y)).toBe(true);
      expect(Number.isFinite(wp.z)).toBe(true);
    });
    expect(meshCount).toBeGreaterThan(0);

    tracker.release();
  });

  it('returns unit 0 when bounds cannot be measured', () => {
    const empty = new Group();
    const fitted = fitAssembly(empty);
    expect(fitted.unit).toBe(0);
    const holder = fitted.group.children[0];
    expect(holder).toBeDefined();
  });
});