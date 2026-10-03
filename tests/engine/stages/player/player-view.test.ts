import { describe, expect, it, vi } from 'vitest';
import {
  Group,
  InstancedMesh,
  Mesh,
  PerspectiveCamera,
  type Material,
  type BufferGeometry,
} from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createPlayerView } from '../../../../src/engine/stages/player';
import type { PlayerStageView } from '../../../../src/engine/stages/player/player-view';
import { getPlayerConfig } from '../../../../src/engine/stages/player/player-config';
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

describe('createPlayerView', () => {
  it('build attaches subjects only under root', async () => {
    const { ctx, root } = makeContext();
    const view = createPlayerView();
    await view.build(ctx, ctx.tracker.signal);

    expect(root.children.length).toBeGreaterThan(0);
    expect(rootChildCount(root)).toBeGreaterThan(5);
    for (const child of root.children) {
      expect(child.parent).toBe(root);
    }
  });

  it('enter plus scrub(1) reaches a stable end pose', async () => {
    const { ctx } = makeContext();
    const view = createPlayerView();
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
    const view = createPlayerView();
    await view.build(ctx, ctx.tracker.signal);
    view.scrub(0.5);
    const first = snapshotPositions(ctx.root);
    view.scrub(0.5);
    expect(snapshotPositions(ctx.root)).toEqual(first);
  });

  it('teardown releases every tracked geometry and material', async () => {
    const { ctx, root } = makeContext();
    const view = createPlayerView();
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

  it('low tier builds fewer spark instances than high', async () => {
    const high = makeContext('high');
    const low = makeContext('low');
    const highView = createPlayerView();
    const lowView = createPlayerView();
    await highView.build(high.ctx, high.ctx.tracker.signal);
    await lowView.build(low.ctx, low.ctx.tracker.signal);

    const sparkCount = (root: Group): number => {
      let count = 0;
      root.traverse((object) => {
        if (object instanceof InstancedMesh) count = object.count;
      });
      return count;
    };

    expect(sparkCount(low.ctx.root)).toBe(getPlayerConfig('low').sparks.count);
    expect(sparkCount(high.ctx.root)).toBe(getPlayerConfig('high').sparks.count);
    expect(sparkCount(low.ctx.root)).toBeLessThan(sparkCount(high.ctx.root));

    highView.teardown();
    lowView.teardown();
  });

  it('pickables stay under root and poke shifts the knight', async () => {
    const { ctx } = makeContext();
    const view = createPlayerView() as PlayerStageView;
    await view.build(ctx, ctx.tracker.signal);
    view.scrub(0.2);
    const picks = view.pickables();
    expect(picks.length).toBeGreaterThan(0);
    const knightPick = picks.find((p) => p.name === 'knight');
    expect(knightPick).toBeDefined();
    let underRoot = false;
    ctx.root.traverse((node) => {
      if (node === knightPick || knightPick?.parent === node) underRoot = true;
    });
    expect(underRoot).toBe(true);
    const before = snapshotPositions(ctx.root);
    view.poke('knight');
    view.update(1 / 60, 0);
    expect(snapshotPositions(ctx.root)).not.toEqual(before);
  });
});