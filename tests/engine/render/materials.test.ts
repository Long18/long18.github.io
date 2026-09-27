import {
  BackSide,
  BoxGeometry,
  DirectionalLight,
  Mesh,
  MeshPhysicalMaterial,
  MeshBasicMaterial,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
} from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { StagePalette } from '../../../src/engine/stages/stage-context';

const TEST_PALETTE: StagePalette = {
  ink: '#14140f',
  inkRaised: '#24241d',
  paper: '#f4f3ef',
  paperSunk: '#e7e5dd',
  accentSoft: '#f8e08a',
  accent: '#f2c31a',
  accentStrong: '#c98f06',
  signal: '#c0342a',
};
import { createClayMaterial } from '../../../src/engine/render/materials/clay-material';
import { createContactShadow } from '../../../src/engine/render/materials/contact-shadow';
import { createInkOutline } from '../../../src/engine/render/materials/ink-outline';
import { createKnitMaterial } from '../../../src/engine/render/materials/knit-material';
import {
  installSceneEnvironment,
  shadowMapSizeForTier,
} from '../../../src/engine/render/materials/scene-environment';
import { resetShadowBlobTextureForTests } from '../../../src/engine/render/materials/shadow-blob-texture';

afterEach(() => {
  resetShadowBlobTextureForTests();
});

describe('createClayMaterial', () => {
  it('returns MeshPhysical with prototype clay params and disposes', () => {
    const { material, dispose } = createClayMaterial(TEST_PALETTE);
    expect(material).toBeInstanceOf(MeshPhysicalMaterial);
    expect(material.roughness).toBe(0.55);
    expect(material.clearcoat).toBe(0.2);
    expect(material.sheen).toBe(0.7);
    expect(material.sheenRoughness).toBe(0.6);
    const spy = vi.spyOn(material, 'dispose');
    dispose();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe('createKnitMaterial', () => {
  it('returns MeshPhysical with prototype knit params and disposes', () => {
    const { material, dispose } = createKnitMaterial(TEST_PALETTE);
    expect(material).toBeInstanceOf(MeshPhysicalMaterial);
    expect(material.roughness).toBe(0.9);
    expect(material.sheen).toBe(1);
    expect(material.sheenRoughness).toBe(0.4);
    const spy = vi.spyOn(material, 'dispose');
    dispose();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe('createInkOutline', () => {
  it('adds an inverted-hull child in ink and disposes its material', () => {
    const source = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial());
    const { outline, dispose } = createInkOutline(source, 0.05, TEST_PALETTE);
    expect(source.children).toContain(outline);
    const mat = outline.material as MeshBasicMaterial;
    expect(mat.side).toBe(BackSide);
    expect(mat.color.getHexString()).toBe(TEST_PALETTE.ink.replace('#', ''));
    expect(outline.scale.x).toBeCloseTo(1.05, 4);
    const spy = vi.spyOn(mat, 'dispose');
    dispose();
    expect(spy).toHaveBeenCalledTimes(1);
    source.geometry.dispose();
    (source.material as MeshBasicMaterial).dispose();
  });
});

describe('createContactShadow', () => {
  it('returns a transparent ink blob plane and disposes geometry and material', () => {
    const { mesh, dispose } = createContactShadow(2, TEST_PALETTE, 'dark');
    expect(mesh).toBeInstanceOf(Mesh);
    const mat = mesh.material as MeshBasicMaterial;
    expect(mat.transparent).toBe(true);
    expect(mat.depthWrite).toBe(false);
    expect(mat.opacity).toBe(0.8);
    expect(mat.map).toBeTruthy();
    const geomSpy = vi.spyOn(mesh.geometry, 'dispose');
    const matSpy = vi.spyOn(mat, 'dispose');
    dispose();
    expect(geomSpy).toHaveBeenCalledTimes(1);
    expect(matSpy).toHaveBeenCalledTimes(1);
  });
});

describe('installSceneEnvironment', () => {
  function mockRenderer() {
    return {
      shadowMap: { enabled: false, type: 0 },
    } as unknown as WebGLRenderer;
  }

  it('sets scene environment and a key light once', () => {
    vi.spyOn(PMREMGenerator.prototype, 'fromScene').mockReturnValue({
      texture: { dispose: vi.fn() },
    } as never);
    vi.spyOn(PMREMGenerator.prototype, 'dispose').mockImplementation(() => {});

    const scene = new Scene();
    const env = installSceneEnvironment(mockRenderer(), scene, 'medium');

    expect(scene.environment).toBeTruthy();
    expect(scene.environmentIntensity).toBe(0.55);
    expect(scene.children.some((c) => c instanceof DirectionalLight)).toBe(true);
    env.dispose();
    vi.restoreAllMocks();
  });

  it('enables a 2048 shadow map only on high tier', () => {
    vi.spyOn(PMREMGenerator.prototype, 'fromScene').mockReturnValue({
      texture: { dispose: vi.fn() },
    } as never);
    vi.spyOn(PMREMGenerator.prototype, 'dispose').mockImplementation(() => {});

    const renderer = mockRenderer();
    const scene = new Scene();
  const high = installSceneEnvironment(renderer, scene, 'high');
    expect(renderer.shadowMap.enabled).toBe(true);
    expect(high.keyLight.castShadow).toBe(true);
    expect(high.keyLight.shadow.mapSize.x).toBe(2048);
    high.dispose();

    const rendererLow = mockRenderer();
    const low = installSceneEnvironment(rendererLow, new Scene(), 'low');
    expect(rendererLow.shadowMap.enabled).toBe(false);
    expect(low.keyLight.castShadow).toBe(false);
    low.dispose();
    vi.restoreAllMocks();
  });

  it('shadowMapSizeForTier is null except high', () => {
    expect(shadowMapSizeForTier('high')).toBe(2048);
    expect(shadowMapSizeForTier('medium')).toBeNull();
    expect(shadowMapSizeForTier('low')).toBeNull();
  });
});