import { describe, expect, it, vi } from 'vitest';
import {
  BoxGeometry,
  Group,
  Texture,
  InstancedMesh,
  Mesh,
  ShaderMaterial,
  PerspectiveCamera,
  type Material,
  type BufferGeometry,
  type Object3D,
} from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createStackView } from '../../../../src/engine/stages/stack';
import { getStackConfig } from '../../../../src/engine/stages/stack/stack-config';
import { TUNNEL_BACKDROP_MODEL_KIND } from '../../../../src/engine/stages/stack/subjects/tunnel-backdrop-model-subject';
import { WORKSHOP_MODEL_KIND } from '../../../../src/engine/stages/stack/subjects/workshop-model-subject';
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

function fakeHexagon(): Group {
  const root = new Group();
  const grass = new Mesh(new BoxGeometry(0.3, 0.05, 0.3));
  grass.name = 'hex_grass';
  const forge = new Mesh(new BoxGeometry(0.2, 0.2, 0.2));
  forge.name = 'building_blacksmith_yellow';
  root.add(grass, forge);
  return root;
}

function fakeStageAssets(options: {
  model?: () => Promise<Object3D>;
  texture?: () => Promise<Texture>;
}): StageAssets {
  const map = new Texture();
  return {
    model: options.model ?? (async () => fakeHexagon().clone(true)),
    texture: options.texture ?? (async () => map),
  };
}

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
      object.scale.x,
    );
  });
  return values;
}

describe('createStackView', () => {
  it('build attaches subjects only under root', async () => {
    const { ctx, root } = makeContext();
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);

    expect(root.children.length).toBeGreaterThan(0);
    expect(rootChildCount(root)).toBeGreaterThan(5);
    const content = (view.subject?.() as import('three').Group[])[0];
    expect(content?.renderOrder).toBe(0);
    for (const child of root.children) {
      expect(child.parent).toBe(root);
    }
    view.teardown();
  });

  it('enter plus scrub(1) reaches a stable end pose', async () => {
    const { ctx } = makeContext();
    const view = createStackView();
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
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);
    view.scrub(0.5);
    const first = snapshotPositions(ctx.root);
    view.scrub(0.5);
    expect(snapshotPositions(ctx.root)).toEqual(first);
    view.teardown();
  });

  it('teardown releases every tracked geometry and material', async () => {
    const { ctx, root } = makeContext();
    const view = createStackView();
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

    expect(geoDispose.mock.calls.length).toBeGreaterThanOrEqual(geometries);
    expect(matDispose.mock.calls.length).toBeGreaterThanOrEqual(materials);
  });

  it('builds gpu ember particles', async () => {
    const { ctx } = makeContext();
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);
    let shader = false;
    ctx.root.traverse((object) => {
      if (object instanceof InstancedMesh && object.material instanceof ShaderMaterial) {
        shader = true;
      }
    });
    expect(shader).toBe(true);
    view.teardown();
  });

  it('low tier builds fewer embers than high', async () => {
    const high = makeContext('high');
    const low = makeContext('low');
    const highView = createStackView();
    const lowView = createStackView();
    await highView.build(high.ctx, high.ctx.tracker.signal);
    await lowView.build(low.ctx, low.ctx.tracker.signal);

    const emberCount = (root: Group): number => {
      let count = 0;
      root.traverse((object) => {
        if (object instanceof InstancedMesh) count = object.count;
      });
      return count;
    };

    expect(emberCount(low.ctx.root)).toBe(getStackConfig('low').embers.count);
    expect(emberCount(high.ctx.root)).toBe(getStackConfig('high').embers.count);
    expect(emberCount(low.ctx.root)).toBeLessThan(emberCount(high.ctx.root));

    highView.teardown();
    lowView.teardown();
  });

  it('exposes camera path and hold look', () => {
    const view = createStackView();
    expect(view.camera.path.length).toBeGreaterThan(0);
    view.holdLook?.(0.5);
    expect(view.look).toBe(0.5);
    view.hold?.(0.5);
    expect(view.look).toBe(0.5);
  });

  it('pickables and poke flip a coin', async () => {
    const { ctx } = makeContext();
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);
    expect(view.pickables().length).toBeGreaterThan(0);
    const before = snapshotPositions(ctx.root);
    view.poke('coin-unity');
    view.scrub(0.3);
    expect(snapshotPositions(ctx.root)).not.toEqual(before);
  });

  it('uses asset subjects when ctx.assets loads', async () => {
    const { ctx } = makeContext();
    ctx.assets = fakeStageAssets({});
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);
    let backdrop: Object3D | undefined;
    let workshop: Object3D | undefined;
    ctx.root.traverse((child) => {
      if (child.userData.backdropKind === TUNNEL_BACKDROP_MODEL_KIND) backdrop = child;
      if (child.userData.workshopKind === WORKSHOP_MODEL_KIND) workshop = child;
    });
    expect(backdrop).toBeDefined();
    expect(workshop).toBeDefined();
    view.teardown();
  });

  it('falls back to primitives when asset loads reject', async () => {
    const { ctx } = makeContext();
    ctx.assets = fakeStageAssets({
      model: async () => {
        throw new Error('load failed');
      },
      texture: async () => {
        throw new Error('load failed');
      },
    });
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);
    expect(
      ctx.root.children.some((child) => child.userData.backdropKind === TUNNEL_BACKDROP_MODEL_KIND),
    ).toBe(false);
    expect(
      ctx.root.children.some((child) => child.userData.workshopKind === WORKSHOP_MODEL_KIND),
    ).toBe(false);
    view.teardown();
  });

  it('tracked asset textures dispose on teardown', async () => {
    const { ctx } = makeContext();
    const map = new Texture();
    const dispose = vi.spyOn(map, 'dispose');
    ctx.assets = fakeStageAssets({ texture: async () => map });
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);
    view.teardown();
    ctx.tracker.release();
    expect(dispose).toHaveBeenCalled();
  });
});
describe('stack view with no featured skills', () => {
  it('builds without logging a bad Object3D.add', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { ctx } = makeContext();
    await createStackView({ coins: [] }).build(ctx, new AbortController().signal);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
