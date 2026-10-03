import { describe, expect, it, vi } from 'vitest';
import { Group, Mesh, PerspectiveCamera, type BufferGeometry, type Material } from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createExploreView } from '../../../../src/engine/stages/explore';
import { getExploreConfig } from '../../../../src/engine/stages/explore/explore-config';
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

function makeContext(tier: StageContext['tier'] = 'high'): {
  ctx: StageContext;
  root: Group;
} {
  const root = new Group();
  const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 200);
  const tracker = createDisposalTracker();
  const ctx: StageContext = {
    root,
    camera,
    tier,
    reducedMotion: true,
    narrow: false,
    palette,
    tracker,
    subjectFrameDistance: { value: 5 },
  };
  return { ctx, root };
}

function rootChildCount(root: Group): number {
  let count = 0;
  root.traverse((object) => {
    if (object !== root) count += 1;
  });
  return count;
}

function collectDisposableCounts(root: Group): { geometries: number; materials: number } {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  root.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    if (mesh.geometry) geometries.add(mesh.geometry);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) materials.add(mat);
  });
  return { geometries: geometries.size, materials: materials.size };
}

function snapshotPositions(root: Group): number[] {
  const values: number[] = [];
  root.traverse((object) => {
    values.push(
      object.position.x,
      object.position.y,
      object.position.z,
      object.scale.x,
      object.rotation.x,
      object.rotation.y,
      object.rotation.z,
    );
  });
  return values;
}

function countRingMeshes(root: Group): number {
  let rings = 0;
  root.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    if (mesh.geometry?.type === 'RingGeometry') rings += 1;
  });
  return rings;
}

describe('createExploreView', () => {
  it('build attaches subjects only under root', async () => {
    const { ctx, root } = makeContext();
    const view = createExploreView();
    await view.build(ctx, ctx.tracker.signal);

    expect(root.children.length).toBe(2);
    expect(rootChildCount(root)).toBeGreaterThan(8);
    for (const child of root.children) {
      expect(child.parent).toBe(root);
    }
  });

  it('enter plus scrub(1) reaches a stable end pose', async () => {
    const { ctx } = makeContext();
    const view = createExploreView();
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(1);
    const end = snapshotPositions(ctx.root);

    view.enter();
    view.scrub(1);
    expect(snapshotPositions(ctx.root)).toEqual(end);
  });

  it('scrub is idempotent at the same progress', async () => {
    const { ctx } = makeContext();
    const view = createExploreView();
    await view.build(ctx, ctx.tracker.signal);
    view.scrub(0.5);
    const first = snapshotPositions(ctx.root);
    view.scrub(0.5);
    expect(snapshotPositions(ctx.root)).toEqual(first);
  });

  it('teardown releases every tracked geometry and material', async () => {
    const { ctx, root } = makeContext();
    const view = createExploreView();
    await view.build(ctx, ctx.tracker.signal);
    const { geometries, materials } = collectDisposableCounts(root);
    expect(geometries).toBeGreaterThan(0);
    expect(materials).toBeGreaterThan(0);

    const geoDispose = vi.fn();
    const matDispose = vi.fn();
    root.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose = geoDispose;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        mat.dispose = matDispose;
      }
    });

    view.teardown();

    expect(geoDispose).toHaveBeenCalledTimes(geometries);
    expect(matDispose).toHaveBeenCalledTimes(materials);
  });

  it('low tier builds fewer ripples than high', async () => {
    const high = makeContext('high');
    const low = makeContext('low');
    const highView = createExploreView();
    const lowView = createExploreView();
    await highView.build(high.ctx, high.ctx.tracker.signal);
    await lowView.build(low.ctx, low.ctx.tracker.signal);

    expect(getExploreConfig('low').ripples.count).toBe(0);
    expect(getExploreConfig('high').ripples.count).toBe(3);
    expect(countRingMeshes(low.ctx.root)).toBeLessThan(countRingMeshes(high.ctx.root));

    highView.teardown();
    lowView.teardown();
  });

  it('scrub maps entry framing from Stage 4 to full map by 2.4 s', async () => {
    const { ctx } = makeContext();
    const view = createExploreView();
    await view.build(ctx, ctx.tracker.signal);
    const cfg = getExploreConfig('high');
    const mapGroup = ctx.root.children[0] as Group;
    const mapContent = mapGroup.children[0] as Group;
    view.scrub(0);
    expect(mapContent.scale.x).toBeCloseTo(cfg.map.fromStage4Framing, 4);
    view.scrub(cfg.beats.framing.to);
    expect(mapContent.scale.x).toBeCloseTo(1, 4);
  });

  it('exposes the neutral Port grade look', async () => {
    const view = createExploreView();
    expect(view.look).toEqual(
      expect.objectContaining({
        exposure: 1,
        contrast: 1,
        saturation: 1,
        tintAmount: 0,
        paper: 0,
      }),
    );
  });

  it('pickables and poke enlarge a marker', async () => {
    const { ctx } = makeContext();
    const view = createExploreView();
    await view.build(ctx, ctx.tracker.signal);
    expect(view.pickables().length).toBeGreaterThan(0);
    const before = snapshotPositions(ctx.root);
    view.poke('marker-0');
    view.scrub(0.1);
    expect(snapshotPositions(ctx.root)).not.toEqual(before);
  });
});