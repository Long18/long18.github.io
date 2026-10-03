import { describe, expect, it } from 'vitest';
import { Box3, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Vector3 } from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createStackView } from '../../../../src/engine/stages/stack';
import { buildCodeSheetsSubject } from '../../../../src/engine/stages/stack/subjects/code-sheets-subject';
import { getStackConfig } from '../../../../src/engine/stages/stack/stack-config';
import { stackContentShiftX } from '../../../../src/engine/stages/stack/stack-view-scrub';
import { buildCoinFaceTexture } from '../../../../src/engine/stages/stack/coin-face-texture';
import { resolveSkillCoinFace } from '../../../../src/engine/stages/stack/skill-icons';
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

function makeContext(): { ctx: StageContext } {
  const root = new Group();
  const ctx: StageContext = {
    root,
    camera: new PerspectiveCamera(30, 16 / 9, 0.1, 100),
    tier: 'high',
    reducedMotion: true,
    narrow: false,
    palette,
    tracker: createDisposalTracker(),
    subjectFrameDistance: { value: 5 },
  };
  return { ctx };
}

describe('stack stage props', () => {
  it('places the workshop island on the content group after enter and scrub(0)', async () => {
    const { ctx } = makeContext();
    ctx.camera.aspect = 16 / 10;
    const view = createStackView();
    await view.build(ctx, new AbortController().signal);
    view.enter();
    view.scrub(0);
    ctx.root.updateMatrixWorld(true);

    const measure = view.subject?.();
    expect(measure).toBeDefined();
    const workshop = (Array.isArray(measure) ? measure[0] : measure) as Group;
    expect(workshop.visible).toBe(true);
    const content = workshop.parent as Group;
    expect(content.children.length).toBeGreaterThanOrEqual(2);
    expect(content.position.x).toBeCloseTo(stackContentShiftX(ctx.camera.aspect), 2);
  const worldScale = new Vector3();
    workshop.getWorldScale(worldScale);
    expect(worldScale.x).toBeGreaterThan(0.15);
    let workshopMeshes = 0;
    workshop.traverse((node) => {
      if ((node as Mesh).isMesh) workshopMeshes += 1;
    });
    expect(workshopMeshes).toBeGreaterThan(0);
    const box = new Box3().setFromObject(workshop);
    expect(box.isEmpty()).toBe(false);
    view.teardown();
  });

  it('gives code sheets a canvas map instead of flat grey fill', () => {
    const { ctx } = makeContext();
    const subject = buildCodeSheetsSubject(ctx, getStackConfig('high'));
    let mapped = 0;
    subject.group.traverse((node) => {
      const mesh = node as Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as MeshBasicMaterial;
      if (mat.map && ('image' in mat.map || 'data' in mat.map)) mapped += 1;
    });
    expect(mapped).toBe(getStackConfig('high').tunnel.sheetCount);
    subject.pose({ progress: 0, travel: 0, time: 0 });
    subject.group.traverse((node) => {
      const mesh = node as Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as MeshBasicMaterial;
      expect(mat.map).toBeTruthy();
    });
  });

  it('orients coin face textures like Port cylinders', () => {
    const face = resolveSkillCoinFace({ name: 'Unity', icon: null, mark: 'U' });
    const texture = buildCoinFaceTexture(face, palette);
    expect(texture.rotation).toBeCloseTo(Math.PI / 2, 5);
    expect(texture.colorSpace).toBe('srgb');
  });
});