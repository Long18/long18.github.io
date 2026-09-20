import { describe, expect, it, vi } from 'vitest';
import { Group, InstancedMesh, PerspectiveCamera } from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import type { StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';
import { createPressStartView } from '../../../../src/engine/stages/press-start';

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

function fakeContext(
  tier: StageContext['tier'],
  reducedMotion = false,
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
  };
  return { ctx, tracker };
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
  it('build adds objects under root only', () => {
    const { ctx } = fakeContext('high');
    const parent = new Group();
    parent.add(ctx.root);
    const view = createPressStartView();
    view.build(ctx, ctx.tracker.signal);
    expect(ctx.root.children.length).toBeGreaterThan(0);
    expect(parent.children).toEqual([ctx.root]);
  });

  it('enter plus scrub(1) reaches a stable end pose', () => {
    const { ctx } = fakeContext('high');
    const view = createPressStartView();
    view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(1);
    const end = snapshotPositions(ctx.root);
    view.enter();
    view.scrub(1);
    expect(snapshotPositions(ctx.root)).toBe(end);
  });

  it('scrub is idempotent at the same t', () => {
    const { ctx } = fakeContext('high');
    const view = createPressStartView();
    view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(0.5);
    const snap = snapshotPositions(ctx.root);
    view.scrub(0.5);
    expect(snapshotPositions(ctx.root)).toBe(snap);
  });

  it('teardown and tracker.release dispose built assets', () => {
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
    view.build(ctx, ctx.tracker.signal);
    expect(disposeSpies.length).toBeGreaterThan(0);
    view.teardown();
    tracker.release();
    expect(disposeSpies.every((spy) => spy.mock.calls.length === 1)).toBe(true);
  });

  it('low tier builds fewer frost particles', () => {
    const highCtx = fakeContext('high');
    const lowCtx = fakeContext('low');
    const highView = createPressStartView();
    const lowView = createPressStartView();
    highView.build(highCtx.ctx, highCtx.ctx.tracker.signal);
    lowView.build(lowCtx.ctx, lowCtx.ctx.tracker.signal);
    expect(particleInstanceCount(lowCtx.ctx.root)).toBeLessThan(
      particleInstanceCount(highCtx.ctx.root),
    );
  });

  it('update does not move hand under reduced motion', () => {
    const { ctx } = fakeContext('high', true);
    const view = createPressStartView();
    view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(0.4);
    const before = ctx.root.children[2]?.position.y ?? 0;
    view.update(0.05, 1);
    view.update(0.05, 1);
    const after = ctx.root.children[2]?.position.y ?? 0;
    expect(after).toBe(before);
  });
});