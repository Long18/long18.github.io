import { describe, expect, it } from 'vitest';
import {
  Box3,
  BoxGeometry,
  Group,
  Mesh,
  PerspectiveCamera,
  Vector3,
} from 'three';

import { applyCamera } from '../../../../src/engine/camera/apply-camera';
import { DEFAULT_CAP_FOV } from '../../../../src/engine/camera/camera-config';
import { fovFor } from '../../../../src/engine/camera/framing';
import type { SubjectFrame } from '../../../../src/engine/camera/framing';
import { tickSubjectFrame } from '../../../../src/engine/render/scene-director-subject-frame';
import { createSubjectFrameReader } from '../../../../src/engine/render/subject-frame-read';
import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createStackView } from '../../../../src/engine/stages/stack';
import { getStackConfig } from '../../../../src/engine/stages/stack/stack-config';
import { stackSubjectSlotFrame } from '../../../helpers/stack-subject-slot-frame';
import type { StageAssets, StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';

function fakeWorkshopAssets(): StageAssets {
  return {
    model: async () => {
      const root = new Group();
      const grass = new Mesh(new BoxGeometry(0.12, 0.03, 0.12));
      grass.name = 'hex_grass';
      const forge = new Mesh(new BoxGeometry(0.08, 0.1, 0.08));
      forge.name = 'building_blacksmith_yellow';
      root.add(grass, forge);
      return root;
    },
    texture: async () => {
      throw new Error('no texture');
    },
  };
}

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

const TARGET_NDC = { x: 0.45, y: -0.07 };
const NDC_TOL = 0.1;
const WIDTH_NDC_MIN = 0.08;

const centre = new Vector3();
const ndc = new Vector3();
const box = new Box3();

function makeContext(aspect: number): StageContext {
  const root = new Group();
  const camera = new PerspectiveCamera(30, aspect, 0.1, 500);
  const tracker = createDisposalTracker();
  return {
    root,
    camera,
    tier: 'high',
    reducedMotion: true,
    narrow: aspect < 1,
    palette,
    tracker,
    subjectFrameDistance: { value: 5 },
  };
}

function subjectFrameReader(frame: SubjectFrame) {
  const reader = createSubjectFrameReader();
  Object.assign(reader.goal, frame);
  Object.assign(reader.current, frame);
  return reader;
}

function stackFramingRadius(): number {
  return getStackConfig('high').camera.subjectRadius ?? 1;
}

function applyStackDirectorFraming(
  camera: PerspectiveCamera,
  width: number,
  height: number,
): void {
  const stageCam = getStackConfig('high').camera;
  const fov = fovFor({
    designAspect: stageCam.designAspect,
    designFov: stageCam.designFov,
    aspect: width / height,
    capFov: DEFAULT_CAP_FOV,
  });
  applyCamera(camera, {
    path: stageCam.path,
    t: 0,
    rigOffset: { x: 0, y: 0 },
    influence: 1,
    zoom: 0,
    fov,
  });
  const frame = stackSubjectSlotFrame(width, height);
  tickSubjectFrame(
    camera,
    subjectFrameReader(frame),
    {
      viewportWidth: width,
      viewportHeight: height,
      dt: 0,
      reducedMotion: true,
      target: [0, 0, 0],
      subjectRadius: stackFramingRadius(),
    },
  );
}

function workshopGroup(view: ReturnType<typeof createStackView>, root: Group): Group {
  const subjects = view.subject?.();
  const workshop = (Array.isArray(subjects) ? subjects[0] : subjects) as Group | undefined;
  if (workshop) return workshop;
  let found: Group | undefined;
  root.traverse((node) => {
    if (found) return;
    if (node.userData.pickId === 'workshop-forge') found = node.parent as Group;
  });
  if (!found) throw new Error('missing workshop group');
  return found;
}

function projectWorkshop(
  view: ReturnType<typeof createStackView>,
  root: Group,
  camera: PerspectiveCamera,
): { centreX: number; centreY: number; widthNdc: number } {
  const workshop = workshopGroup(view, root);

  workshop.updateMatrixWorld(true);
  box.setFromObject(workshop);
  box.getCenter(centre);
  ndc.copy(centre).project(camera);

  let ndcMinX = Infinity;
  let ndcMaxX = -Infinity;
  for (const corner of [
    new Vector3(box.min.x, box.min.y, box.min.z),
    new Vector3(box.min.x, box.min.y, box.max.z),
    new Vector3(box.min.x, box.max.y, box.min.z),
    new Vector3(box.min.x, box.max.y, box.max.z),
    new Vector3(box.max.x, box.min.y, box.min.z),
    new Vector3(box.max.x, box.min.y, box.max.z),
    new Vector3(box.max.x, box.max.y, box.min.z),
    new Vector3(box.max.x, box.max.y, box.max.z),
  ]) {
    corner.project(camera);
    ndcMinX = Math.min(ndcMinX, corner.x);
    ndcMaxX = Math.max(ndcMaxX, corner.x);
  }
  const widthNdc = ndcMaxX - ndcMinX;

  return { centreX: ndc.x, centreY: ndc.y, widthNdc };
}

describe('stack workshop island placement', () => {
  it('matches Port NDC at 1280×800 at scrub 0', async () => {
    const width = 1280;
    const height = 800;
    const ctx = makeContext(width / height);
    ctx.assets = fakeWorkshopAssets();
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(0);
    applyStackDirectorFraming(ctx.camera, width, height);
    ctx.root.updateMatrixWorld(true);

    const { centreX, centreY, widthNdc } = projectWorkshop(view, ctx.root, ctx.camera);

    expect(centreX, 'workshop ndc.x').toBeGreaterThanOrEqual(TARGET_NDC.x - NDC_TOL);
    expect(centreX).toBeLessThanOrEqual(TARGET_NDC.x + NDC_TOL);
    expect(centreY, 'workshop ndc.y').toBeGreaterThanOrEqual(TARGET_NDC.y - NDC_TOL);
    expect(centreY).toBeLessThanOrEqual(TARGET_NDC.y + NDC_TOL);
    expect(widthNdc, 'workshop width ndc').toBeGreaterThanOrEqual(WIDTH_NDC_MIN);
    expect(ctx.camera.view?.enabled).toBe(true);
    expect(ctx.camera.view?.offsetX ?? 0).not.toBe(0);

    view.teardown();
    ctx.tracker.release();
  });

  it('keeps content group in the Port slot using director-style radius', async () => {
    const width = 1280;
    const height = 800;
    const ctx = makeContext(width / height);
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(0);
    const radius = stackFramingRadius();
    const domFrame = { cx: 870.390625, cy: 400, size: 368 };
    const stageCam = getStackConfig('high').camera;
    const fov = fovFor({
      designAspect: stageCam.designAspect,
      designFov: stageCam.designFov,
      aspect: width / height,
      capFov: DEFAULT_CAP_FOV,
    });
    applyCamera(ctx.camera, {
      path: stageCam.path,
      t: 0,
      rigOffset: { x: 0, y: 0 },
      influence: 1,
      zoom: 0,
      fov,
    });
    tickSubjectFrame(
      ctx.camera,
      subjectFrameReader(domFrame),
      {
        viewportWidth: width,
        viewportHeight: height,
        dt: 0,
        reducedMotion: true,
        target: [0, 0, 0],
        subjectRadius: radius,
      },
    );
    ctx.root.updateMatrixWorld(true);
    const { centreX } = projectWorkshop(view, ctx.root, ctx.camera);
    expect(centreX).toBeGreaterThanOrEqual(TARGET_NDC.x - NDC_TOL);
    expect(centreX).toBeLessThanOrEqual(TARGET_NDC.x + NDC_TOL);
    view.teardown();
    ctx.tracker.release();
  });

  it('matches Port NDC with live DOM slot metrics at 1280×800', async () => {
    const width = 1280;
    const height = 800;
    const ctx = makeContext(width / height);
    ctx.assets = fakeWorkshopAssets();
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(0);
    const domFrame = { cx: 870.390625, cy: 400, size: 368 };
    const stageCam = getStackConfig('high').camera;
    const fov = fovFor({
      designAspect: stageCam.designAspect,
      designFov: stageCam.designFov,
      aspect: width / height,
      capFov: DEFAULT_CAP_FOV,
    });
    applyCamera(ctx.camera, {
      path: stageCam.path,
      t: 0,
      rigOffset: { x: 0, y: 0 },
      influence: 1,
      zoom: 0,
      fov,
    });
    tickSubjectFrame(
      ctx.camera,
      subjectFrameReader(domFrame),
      {
        viewportWidth: width,
        viewportHeight: height,
        dt: 0,
        reducedMotion: true,
        target: [0, 0, 0],
        subjectRadius: stackFramingRadius(),
      },
    );
    ctx.root.updateMatrixWorld(true);
    const { centreX, centreY, widthNdc } = projectWorkshop(view, ctx.root, ctx.camera);
    expect(centreX).toBeGreaterThanOrEqual(TARGET_NDC.x - NDC_TOL);
    expect(centreX).toBeLessThanOrEqual(TARGET_NDC.x + NDC_TOL);
    expect(centreY).toBeGreaterThanOrEqual(TARGET_NDC.y - NDC_TOL);
    expect(centreY).toBeLessThanOrEqual(TARGET_NDC.y + NDC_TOL);
    expect(widthNdc).toBeGreaterThanOrEqual(WIDTH_NDC_MIN);
    view.teardown();
    ctx.tracker.release();
  });

  it('stays inside the frustum at 375×812 at scrub 0', async () => {
    const width = 375;
    const height = 812;
    const ctx = makeContext(width / height);
    ctx.assets = fakeWorkshopAssets();
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(0);
    applyStackDirectorFraming(ctx.camera, width, height);
    ctx.root.updateMatrixWorld(true);

    const { centreX, centreY } = projectWorkshop(view, ctx.root, ctx.camera);
    expect(Math.abs(centreX)).toBeLessThan(0.9);
    expect(Math.abs(centreY)).toBeLessThan(0.9);

    view.teardown();
    ctx.tracker.release();
  });
});