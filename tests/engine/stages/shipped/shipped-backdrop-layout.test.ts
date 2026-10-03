import { describe, expect, it } from 'vitest';
import { Group, Mesh, PerspectiveCamera, PlaneGeometry, Vector3 } from 'three';

import {
  backdropLayerPlaneSize,
  viewRectAt,
} from '../../../../src/engine/stages/player/subjects/backdrop-model-subject';
import {
  poseShippedBackdropPlane,
  shippedBackdropCoverSize,
  SHIPPED_BACKDROP_PARALLAX,
} from '../../../../src/engine/stages/shipped/shipped-backdrop-layout';

const FOV = 30;
const Z_CAM = 8;
const DEPTH = 14;

function viewSizeAt(aspect: number): { viewW: number; viewH: number } {
  const camera = new PerspectiveCamera(FOV, aspect, 0.1, 100);
  camera.position.set(0, 0, Z_CAM);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const originZ = camera.position.length();
  const r = viewRectAt(camera, originZ + DEPTH);
  return { viewW: r.x1 - r.x0, viewH: r.y1 - r.y0 };
}

describe('shippedBackdropCoverSize', () => {
  const artAspect = 16 / 9;

  it.each([
    [1280 / 800, 'wide desktop'],
    [375 / 812, 'narrow phone'],
    [16 / 9, 'design aspect'],
  ])('covers the view at aspect %s (%s)', (aspect) => {
    const { viewW, viewH } = viewSizeAt(aspect);
    const room = 1 + 2 * SHIPPED_BACKDROP_PARALLAX;
    const { pw, ph } = shippedBackdropCoverSize({ viewW, viewH, artAspect });

    expect(pw).toBeGreaterThanOrEqual(viewW * room - 1e-6);
    expect(ph).toBeGreaterThanOrEqual(viewH * room - 1e-6);
  });

  it('matches Port backdropStack cover sizing (room from parallax only)', () => {
    const { viewW, viewH } = viewSizeAt(1280 / 800);
    const fromShipped = shippedBackdropCoverSize({ viewW, viewH, artAspect });
    const fromPort = backdropLayerPlaneSize({
      viewW,
      viewH,
      aspect: artAspect,
      anchor: 'cover',
      height: 1,
      parallax: SHIPPED_BACKDROP_PARALLAX,
    });

    expect(fromShipped.pw).toBeCloseTo(fromPort.pw, 8);
    expect(fromShipped.ph).toBeCloseTo(fromPort.ph, 8);
  });

  it('posed plane corners stay outside the NDC edges', () => {
    const aspect = 1280 / 800;
    const camera = new PerspectiveCamera(FOV, aspect, 0.1, 100);
    camera.position.set(0, 0, Z_CAM);
    camera.updateProjectionMatrix();
    const group = new Group();
    const mesh = new Mesh(new PlaneGeometry(1, 1));
    group.add(mesh);

    poseShippedBackdropPlane({ camera, group, mesh, artAspect, reveal: 1 });
    group.updateMatrixWorld(true);

    const corner = new Vector3();
    const ndc = [
      corner.set(-0.5, -0.5, 0).applyMatrix4(mesh.matrixWorld).project(camera).y,
      corner.set(-0.5, 0.5, 0).applyMatrix4(mesh.matrixWorld).project(camera).y,
    ];
    expect(ndc[1]).toBeGreaterThanOrEqual(0.95);
    expect(ndc[0]).toBeLessThanOrEqual(-0.95);
  });
});