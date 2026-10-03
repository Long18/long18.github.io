import { describe, expect, it, vi } from 'vitest';
import {
  Group,
  InstancedMesh,
  Mesh,
  PerspectiveCamera,
  Scene,
  type Material,
  type BufferGeometry,
} from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createTimelineView } from '../../../../src/engine/stages/timeline';
import { getTimelineConfig } from '../../../../src/engine/stages/timeline/timeline-config';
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
      object.scale.y,
      object.scale.z,
    );
  });
  return values;
}

describe('createTimelineView', () => {
  it('build attaches subjects only under root', async () => {
    const { ctx, root } = makeContext();
    const view = createTimelineView();
    await view.build(ctx, ctx.tracker.signal);

    expect(root.children.length).toBeGreaterThan(0);
    expect(rootChildCount(root)).toBeGreaterThan(2);
    for (const child of root.children) {
      expect(child.parent).toBe(root);
    }
  });

  it('enter plus scrub(1) reaches a stable end pose', async () => {
    const { ctx } = makeContext();
    const view = createTimelineView();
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
    const view = createTimelineView();
    await view.build(ctx, ctx.tracker.signal);
    view.scrub(0.5);
    const first = snapshotPositions(ctx.root);
    view.scrub(0.5);
    expect(snapshotPositions(ctx.root)).toEqual(first);
  });

  it('teardown releases every tracked geometry and material', async () => {
    const { ctx, root } = makeContext();
    const view = createTimelineView();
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

  it('low tier builds fewer cloud instances than high', async () => {
    const high = makeContext('high');
    const low = makeContext('low');
    const highView = createTimelineView();
    const lowView = createTimelineView();
    await highView.build(high.ctx, high.ctx.tracker.signal);
    await lowView.build(low.ctx, low.ctx.tracker.signal);

    const cloudCount = (root: Group): number => {
      let count = 0;
      root.traverse((object) => {
        if (object instanceof InstancedMesh) count = object.count;
      });
      return count;
    };

    const highCfg = getTimelineConfig('high');
    const lowCfg = getTimelineConfig('low');
    const expectedHigh = highCfg.clouds.layerCounts.reduce((a, b) => a + b, 0);
    const expectedLow = lowCfg.clouds.layerCounts.reduce((a, b) => a + b, 0);

    expect(cloudCount(high.ctx.root)).toBe(expectedHigh);
    expect(cloudCount(low.ctx.root)).toBe(expectedLow);
    expect(cloudCount(low.ctx.root)).toBeLessThan(cloudCount(high.ctx.root));

    highView.teardown();
    lowView.teardown();
  });

  it('exposes camera path and mountFront', async () => {
    const { ctx } = makeContext();
    const view = createTimelineView();
    expect(view.camera.path.length).toBeGreaterThan(0);
    await view.build(ctx, ctx.tracker.signal);
    const front = new Scene();
    view.mountFront(front);
    expect(front.children.length).toBe(1);
    view.teardown();
  });

  it('pickables and poke request place scroll', async () => {
    const { ctx } = makeContext();
    const view = createTimelineView();
    await view.build(ctx, ctx.tracker.signal);
    expect(view.pickables().length).toBeGreaterThan(0);
    view.poke('place-1');
    expect(view.consumePlaceScroll()).toBe(1);
    expect(view.consumePlaceScroll()).toBeNull();
  });
});