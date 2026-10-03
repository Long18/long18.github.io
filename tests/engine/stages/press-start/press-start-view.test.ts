import { describe, expect, it, vi } from 'vitest';
import {
  Bone,
  BoxGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
} from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import type { StageAssets, StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';
import { createPressStartView } from '../../../../src/engine/stages/press-start';
import {
  hexRelativeLuminance,
  PRESS_START_BACKDROP_LUMINANCE_MAX,
} from '../../../../src/engine/stages/press-start/press-start-frost-spec';
import { HAND_MODEL_KIND } from '../../../../src/engine/stages/press-start/subjects/hand-model-subject';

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

const FAKE_HAND_BONES = [
  'Wrist_R',
  'Index_Tip_R',
  'Index_Metacarpal_R',
  'Little_Metacarpal_R',
  'Index_Proximal_R',
  'Index_Intermediate_R',
  'Index_Distal_R',
  'Middle_Proximal_R',
  'Middle_Intermediate_R',
  'Middle_Distal_R',
  'Middle_Tip_R',
  'Ring_Proximal_R',
  'Ring_Intermediate_R',
  'Ring_Distal_R',
  'Little_Proximal_R',
  'Little_Intermediate_R',
  'Little_Distal_R',
  'Thumb_Metacarpal_R',
  'Thumb_Proximal_R',
  'Thumb_Distal_R',
  'Thumb_Tip_R',
] as const;

function fakeHandModel(): Group {
  const model = new Group();
  for (const name of FAKE_HAND_BONES) {
    const bone = new Bone();
    bone.name = name;
    if (name === 'Index_Tip_R') bone.position.set(0, 0.14, 0);
    model.add(bone);
  }
  model.add(
    new Mesh(new BoxGeometry(0.2, 0.2, 0.2), new MeshStandardMaterial()),
  );
  return model;
}

function fakeAssets(
  model: () => Promise<Group> = async () => fakeHandModel(),
): StageAssets {
  return {
    model: model as StageAssets['model'],
    texture: async () => {
      throw new Error('unused');
    },
  };
}

function fakeContext(
  tier: StageContext['tier'],
  reducedMotion = false,
  assets?: StageAssets,
): { ctx: StageContext; tracker: ReturnType<typeof createDisposalTracker> } {
  const tracker = createDisposalTracker();
  const root = new Group();
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.4, 4);
  const ctx: StageContext = {
    root,
    camera,
    tier,
    reducedMotion,
    narrow: false,
    palette,
    tracker,
    subjectFrameDistance: { value: 5 },
    ...(assets ? { assets } : {}),
  };
  return { ctx, tracker };
}

function handKind(root: Group): string | undefined {
  let kind: string | undefined;
  root.traverse((node) => {
    if (node.userData.pickId === 'hand') kind = node.userData.handKind;
  });
  return kind;
}

function particleInstanceCount(root: Group): number {
  let count = 0;
  root.traverse((obj) => {
    if (obj instanceof InstancedMesh) count = obj.count;
  });
  return count;
}

function snapshotPositions(root: Group): string {
  const rows: number[][] = [];
  root.traverse((obj) => {
    rows.push([obj.position.x, obj.position.y, obj.position.z]);
  });
  return JSON.stringify(rows);
}

describe('createPressStartView', () => {
  it('build adds objects under root only', async () => {
    const { ctx } = fakeContext('high');
    const parent = new Group();
    parent.add(ctx.root);
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    expect(ctx.root.children.length).toBeGreaterThan(0);
    expect(parent.children).toEqual([ctx.root]);
  });

  it('applies viewport hand scale when build finishes', async () => {
    const { ctx } = fakeContext('high');
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    const hand = ctx.root.children[2] as Group;
    expect(hand.userData.pickId).toBe('hand');
    expect(hand.scale.x).toBeGreaterThan(1);
  });

  it('enter plus scrub(1) reaches a stable end pose', async () => {
    const { ctx } = fakeContext('high');
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(1);
    const end = snapshotPositions(ctx.root);
    view.enter();
    view.scrub(1);
    expect(snapshotPositions(ctx.root)).toBe(end);
  });

  it('scrub is idempotent at the same t', async () => {
    const { ctx } = fakeContext('high');
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(0.5);
    const snap = snapshotPositions(ctx.root);
    view.scrub(0.5);
    expect(snapshotPositions(ctx.root)).toBe(snap);
  });

  it('teardown and tracker.release dispose built assets', async () => {
    const { ctx, tracker } = fakeContext('high');
    const disposeSpies: Array<{ mock: { calls: unknown[] } }> = [];
    const baseTrack = tracker.track.bind(tracker);
    tracker.track = <T extends { dispose: () => void }>(d: T): T => {
      disposeSpies.push(
        vi.spyOn(d as { dispose: () => void }, 'dispose') as {
          mock: { calls: unknown[] };
        },
      );
      return baseTrack(d);
    };
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    expect(disposeSpies.length).toBeGreaterThan(0);
    view.teardown();
    tracker.release();
    expect(disposeSpies.every((spy) => spy.mock.calls.length === 1)).toBe(true);
  });

  it('uses the asset hand when ctx.assets loads', async () => {
    const { ctx } = fakeContext('high', false, fakeAssets());
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    expect(handKind(ctx.root)).toBe(HAND_MODEL_KIND);
  });

  it('uses the primitive hand when ctx.assets is absent', async () => {
    const { ctx } = fakeContext('high');
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    expect(handKind(ctx.root)).toBeUndefined();
  });

  it('falls back to primitive when the hand load rejects', async () => {
    const assets = fakeAssets(async () => {
      throw new Error('load failed');
    });
    const { ctx } = fakeContext('high', false, assets);
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    expect(handKind(ctx.root)).toBeUndefined();
  });

  it('releases asset-hand meshes through tracker.release', async () => {
    const { ctx, tracker } = fakeContext('high', false, fakeAssets());
    const disposeSpies: Array<{ mock: { calls: unknown[] } }> = [];
    const baseTrack = tracker.track.bind(tracker);
    tracker.track = <T extends { dispose: () => void }>(d: T): T => {
      disposeSpies.push(
        vi.spyOn(d as { dispose: () => void }, 'dispose') as {
          mock: { calls: unknown[] };
        },
      );
      return baseTrack(d);
    };
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    view.teardown();
    tracker.release();
    expect(disposeSpies.length).toBeGreaterThan(0);
    expect(disposeSpies.every((spy) => spy.mock.calls.length === 1)).toBe(true);
  });

  it('low tier builds fewer frost particles', async () => {
    const highCtx = fakeContext('high');
    const lowCtx = fakeContext('low');
    const highView = createPressStartView();
    const lowView = createPressStartView();
    await highView.build(highCtx.ctx, highCtx.ctx.tracker.signal);
    await lowView.build(lowCtx.ctx, lowCtx.ctx.tracker.signal);
    expect(particleInstanceCount(lowCtx.ctx.root)).toBeLessThan(
      particleInstanceCount(highCtx.ctx.root),
    );
  });

  it('exposes hand pickable and poke brightens glow', async () => {
    const { ctx } = fakeContext('high', true);
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    expect(view.pickables()).toHaveLength(1);
    view.poke('hand');
    view.update(0.05, 0);
    view.update(0.05, 0);
    expect(view.pickables()[0].children.length).toBeGreaterThan(0);
  });

  it('update does not move hand under reduced motion', async () => {
    const { ctx } = fakeContext('high', true);
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(0.4);
    const before = ctx.root.children[2]?.position.y ?? 0;
    view.update(0.05, 1);
    view.update(0.05, 1);
    const after = ctx.root.children[2]?.position.y ?? 0;
    expect(after).toBe(before);
  });

  it('keeps backdrop luminance dark at t=0 (frost is pass overlay only)', () => {
    expect(hexRelativeLuminance(palette.ink)).toBeLessThan(PRESS_START_BACKDROP_LUMINANCE_MAX);
  });

  it('pointer plus update eases the hand off centre', async () => {
    const { ctx } = fakeContext('high');
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(0.4);
    const handBefore = ctx.root.children[2]!;
    const x0 = handBefore.position.x;
    view.pointer(0.6, 0.2);
    for (let i = 0; i < 8; i += 1) view.update(1 / 60, 0);
    expect(Math.abs(handBefore.position.x - x0)).toBeGreaterThan(0.02);
  });

  it('mountFront moves the hand into the front scene', async () => {
    const { ctx } = fakeContext('high');
    const view = createPressStartView();
    await view.build(ctx, ctx.tracker.signal);
    const front = new Scene();
    view.mountFront(front);
    expect(front.children.length).toBe(1);
    expect(front.children[0]!.userData.stageId).toBe('press-start');
    expect(ctx.root.children.length).toBe(2);
  });
});