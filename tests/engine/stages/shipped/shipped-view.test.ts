import { describe, expect, it, vi } from 'vitest';
import {
  Group,
  InstancedMesh,
  Mesh,
  PerspectiveCamera,
  ShaderMaterial,
  type BufferGeometry,
  type Material,
} from 'three';

import { stageRefs } from '../../../../src/content/stage-copy';
import { buildSnapshot } from '../../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../../src/content/snapshot/fixture';
import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createShippedView } from '../../../../src/engine/stages/shipped';
import { getShippedConfig } from '../../../../src/engine/stages/shipped/shipped-config';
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
  const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 100);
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
      object.rotation.x,
      object.rotation.y,
      object.rotation.z,
    );
  });
  return values;
}

function dustCount(root: Group): number {
  let count = 0;
  root.traverse((object) => {
    if (object instanceof InstancedMesh) count = object.count;
  });
  return count;
}

function meshCount(root: Group): number {
  let count = 0;
  root.traverse((object) => {
    if (object instanceof Mesh) count += 1;
  });
  return count;
}

const snapshot = buildSnapshot(snapshotFixture, 'en');
const featuredRefs = stageRefs(snapshot, 'shipped', 'featured');

describe('createShippedView', () => {
  it('build attaches subjects only under root', async () => {
    const { ctx, root } = makeContext();
    const view = createShippedView({ featuredRefs });
    await view.build(ctx, ctx.tracker.signal);

    expect(root.children.length).toBeGreaterThan(0);
    expect(rootChildCount(root)).toBeGreaterThan(5);
    for (const child of root.children) {
      expect(child.parent).toBe(root);
    }
    view.teardown();
  });

  it('enter plus scrub(1) reaches a stable end pose', async () => {
    const { ctx } = makeContext();
    const view = createShippedView();
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(1);
    const end = snapshotPositions(ctx.root);

    view.enter();
    view.scrub(1);
    expect(snapshotPositions(ctx.root)).toEqual(end);
    view.teardown();
  });

  it('scrub is idempotent at the same progress', async () => {
    const { ctx } = makeContext();
    const view = createShippedView();
    await view.build(ctx, ctx.tracker.signal);
    view.scrub(0.5);
    const first = snapshotPositions(ctx.root);
    view.scrub(0.5);
    expect(snapshotPositions(ctx.root)).toEqual(first);
    view.teardown();
  });

  it('teardown releases every tracked geometry and material', async () => {
    const { ctx, root } = makeContext();
    const view = createShippedView();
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

  it('low tier builds fewer panes and dust than high', async () => {
    const high = makeContext('high');
    const low = makeContext('low');
    const highView = createShippedView();
    const lowView = createShippedView();
    highView.build(high.ctx, high.ctx.tracker.signal);
    lowView.build(low.ctx, low.ctx.tracker.signal);

    expect(dustCount(low.ctx.root)).toBe(getShippedConfig('low').dust.count);
    expect(dustCount(high.ctx.root)).toBe(getShippedConfig('high').dust.count);
    expect(dustCount(low.ctx.root)).toBeLessThan(dustCount(high.ctx.root));
    expect(meshCount(low.ctx.root)).toBeLessThan(meshCount(high.ctx.root));

    highView.teardown();
    lowView.teardown();
  });

  it('panes use the glass pane shader material', async () => {
    const { ctx } = makeContext();
    const view = createShippedView();
    await view.build(ctx, ctx.tracker.signal);
    let glass = 0;
    ctx.root.traverse((node) => {
      const mesh = node as Mesh;
      if (!mesh.isMesh) return;
      if (mesh.material instanceof ShaderMaterial && 'uRim' in (mesh.material as ShaderMaterial).uniforms) {
        glass += 1;
      }
    });
    expect(glass).toBeGreaterThan(0);
    view.teardown();
  });

  it('holdLook drives the grade look getter', async () => {
    const { ctx } = makeContext();
    const view = createShippedView();
    await view.build(ctx, ctx.tracker.signal);
    expect(view.look).toBe(0);
    view.holdLook?.(0.5);
    expect(view.look).toBe(0.5);
    view.holdCancel?.();
    expect(view.look).toBe(0);
    view.teardown();
  });

  it('pickables and poke flip a pane', async () => {
    const { ctx } = makeContext();
    const view = createShippedView();
    await view.build(ctx, ctx.tracker.signal);
    expect(view.pickables().length).toBeGreaterThan(0);
    const before = snapshotPositions(ctx.root);
    view.poke('pane-0');
    view.scrub(0.2);
    expect(snapshotPositions(ctx.root)).not.toEqual(before);
  });
});