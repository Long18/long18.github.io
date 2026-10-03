import { describe, expect, it } from 'vitest';
import {
  Box3,
  Group,
  PerspectiveCamera,
  Vector3,
  type Object3D,
} from 'three';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { applyCamera } from '../../../src/engine/camera/apply-camera';
import { DEFAULT_CAP_FOV } from '../../../src/engine/camera/camera-config';
import { fovFor } from '../../../src/engine/camera/framing';
import { createDisposalTracker } from '../../../src/engine/stages/disposal-tracker';
import { getExploreConfig } from '../../../src/engine/stages/explore/explore-config';
import { stageViewFactories } from '../../../src/engine/stages/stage-registry';
import type { StageContext, StagePalette } from '../../../src/engine/stages/stage-context';
import type { StageCamera, StageView } from '../../../src/engine/stages/stage-view';
import { getTimelineConfig } from '../../../src/engine/stages/timeline/timeline-config';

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

const ASPECTS = [16 / 9, 9 / 19.5] as const;
const SCRUB_T = [0, 0.5, 0.95] as const;
/** Stage 0 only: hand is below the band while rise=0 (t<ready) and while it drops on complete (Port hand.js HAND_DROP / rise·drop). */
const PRESS_START_SCRUB_T = [0.35, 0.5] as const;
const PRESS_START_EDGE_SCRUB_T = [0, 0.95] as const;
const NDC_X_MIN = -0.9;
const NDC_X_MAX = 0.9;
const NDC_Y_MIN = -0.7;
const NDC_Y_MAX = 0.8;

const snapshot = buildSnapshot(snapshotFixture, 'en');
const stageIds = Object.keys(stageViewFactories);

const ndcCorner = new Vector3();
const box = new Box3();
const centre = new Vector3();

function resolveStageCamera(stageId: string, view: StageView<StageContext>): StageCamera {
  if (view.camera) return view.camera;
  if (stageId === 'timeline') {
    const cfg = getTimelineConfig('high');
    return {
      path: cfg.camera.keyframes,
      designAspect: cfg.camera.designAspect,
      designFov: cfg.camera.designFov,
    };
  }
  const explore = getExploreConfig('high');
  if (stageId === 'explore') return explore.camera;
  throw new Error(`no camera for stage ${stageId}`);
}

function makeContext(aspect: number): { ctx: StageContext; camera: PerspectiveCamera } {
  const root = new Group();
  const camera = new PerspectiveCamera(30, aspect, 0.1, 500);
  const tracker = createDisposalTracker();
  const ctx: StageContext = {
    root,
    camera,
    tier: 'high',
    reducedMotion: true,
    narrow: aspect < 1,
    palette,
    tracker,
    subjectFrameDistance: { value: 5 },
  };
  return { ctx, camera };
}

function mainSubject(view: StageView<StageContext>, root: Group, stageId: string): Object3D {
  if (stageId === 'press-start') return root.children[0] ?? root;
  const measure = view.subject?.();
  if (measure && 'isObject3D' in measure) return measure;
  const picks = view.pickables?.() ?? [];
  if (picks.length > 0) return picks[0];
  if (root.children.length === 0) throw new Error('empty stage root');
  return root.children[0];
}

function projectCentreNdC(object: Object3D, camera: PerspectiveCamera): { x: number; y: number } {
  box.setFromObject(object);
  box.getCenter(centre);
  ndcCorner.copy(centre).project(camera);
  return { x: ndcCorner.x, y: ndcCorner.y };
}

function hasPointInFrontOfCamera(object: Object3D, camera: PerspectiveCamera): boolean {
  const inv = camera.matrixWorldInverse;
  box.setFromObject(object);
  const corners = [
    new Vector3(box.min.x, box.min.y, box.min.z),
    new Vector3(box.min.x, box.min.y, box.max.z),
    new Vector3(box.min.x, box.max.y, box.min.z),
    new Vector3(box.min.x, box.max.y, box.max.z),
    new Vector3(box.max.x, box.min.y, box.min.z),
    new Vector3(box.max.x, box.min.y, box.max.z),
    new Vector3(box.max.x, box.max.y, box.min.z),
    new Vector3(box.max.x, box.max.y, box.max.z),
  ];
  for (const corner of corners) {
    corner.applyMatrix4(inv);
    if (corner.z < 0) return true;
  }
  return false;
}

function applyStageCamera(camera: PerspectiveCamera, stageCam: StageCamera, t: number): void {
  const fov = fovFor({
    designAspect: stageCam.designAspect,
    designFov: stageCam.designFov,
    aspect: camera.aspect,
    capFov: DEFAULT_CAP_FOV,
  });
  applyCamera(camera, {
    path: stageCam.path,
    t,
    rigOffset: { x: 0, y: 0 },
    influence: 1,
    zoom: 0,
    fov,
  });
}

describe('stage subjects stay in frame', () => {
  it('press-start hand centre is intentionally out of band at segment edges (Port rise/drop)', async () => {
    const view = stageViewFactories['press-start'](snapshot);
    const { ctx } = makeContext(16 / 9);
    const stageCam = resolveStageCamera('press-start', view);
    await view.build(ctx, ctx.tracker.signal);
    view.enter();

    for (const t of PRESS_START_EDGE_SCRUB_T) {
      applyStageCamera(ctx.camera, stageCam, t);
      view.scrub(t);
      ctx.root.updateMatrixWorld(true);
      const subject = mainSubject(view, ctx.root, 'press-start');
      const ndc = projectCentreNdC(subject, ctx.camera);
      const inBand =
        ndc.x >= NDC_X_MIN &&
        ndc.x <= NDC_X_MAX &&
        ndc.y >= NDC_Y_MIN &&
        ndc.y <= NDC_Y_MAX;
      expect(inBand, `press-start t=${t} should sit below/outside band while rising or dropping`).toBe(false);
    }

    view.teardown();
    ctx.tracker.release();
  });
  it.each(stageIds)('stage %s main subject within NDC band at both aspects', async (stageId) => {
    const factory = stageViewFactories[stageId];
    const view = factory(snapshot);

    for (const aspect of ASPECTS) {
      const { ctx } = makeContext(aspect);
      const stageCam = resolveStageCamera(stageId, view);
      await view.build(ctx, ctx.tracker.signal);
      view.enter();

      const scrubTimes = stageId === 'press-start' ? PRESS_START_SCRUB_T : SCRUB_T;
      for (const t of scrubTimes) {
        applyStageCamera(ctx.camera, stageCam, t);
        view.scrub(t);
        ctx.root.updateMatrixWorld(true);

        const subject = mainSubject(view, ctx.root, stageId);
        const ndc = projectCentreNdC(subject, ctx.camera);

        expect(
          ndc.x,
          `${stageId} aspect=${aspect} t=${t} ndc.x`,
        ).toBeGreaterThanOrEqual(NDC_X_MIN);
        expect(ndc.x).toBeLessThanOrEqual(NDC_X_MAX);
        expect(
          ndc.y,
          `${stageId} aspect=${aspect} t=${t} ndc.y`,
        ).toBeGreaterThanOrEqual(NDC_Y_MIN);
        expect(ndc.y).toBeLessThanOrEqual(NDC_Y_MAX);
        expect(
          hasPointInFrontOfCamera(subject, ctx.camera),
          `${stageId} aspect=${aspect} t=${t} behind camera`,
        ).toBe(true);
      }

      view.teardown();
      ctx.tracker.release();
    }
  });
});