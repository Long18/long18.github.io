import { BufferGeometry, Material, type Object3D, type Scene, Texture } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { ActorPose } from '../../../src/engine/world/actors/actor-types';
import type { CameraShot } from '../../../src/engine/world/camera-shot';
import { createWorldLayer } from '../../../src/engine/world/world-layer';

const SHOT: CameraShot = { position: [0, 9, 16], target: [0, 1, 0], fov: 35 };

function fakeCanvas() {
  const listeners = new Map<string, unknown>();
  return {
    clientWidth: 800,
    clientHeight: 600,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }),
    addEventListener: vi.fn((type: string, fn: unknown) => listeners.set(type, fn)),
    removeEventListener: vi.fn((type: string) => listeners.delete(type)),
    listeners,
  };
}

function fakeRenderer() {
  const r = {
    scene: null as Scene | null,
    setPixelRatio: vi.fn(),
    setSize: vi.fn(),
    render: vi.fn((scene: Scene) => {
      r.scene = scene;
    }),
    dispose: vi.fn(),
  };
  return r;
}

const pose = (id: string, worldX: number, worldZ = 0): ActorPose => ({
  id,
  color: 'yellow',
  x: 0,
  y: 0,
  scale: 1,
  facing: 1,
  action: 'walk',
  phase: 0.25,
  opacity: 1,
  world: { x: worldX, z: worldZ },
});

function setup(tier: 'high' | 'low' = 'high') {
  const canvas = fakeCanvas();
  const renderer = fakeRenderer();
  const layer = createWorldLayer(canvas as unknown as HTMLCanvasElement, {
    tier,
    makeRenderer: () => renderer,
  });
  return { canvas, renderer, layer };
}

const actors = (scene: Scene): Object3D[] => scene.children.filter((c) => c.name === 'actor');

afterEach(() => vi.restoreAllMocks());

describe('createWorldLayer', () => {
  it('reuses pooled actors and hides the surplus', () => {
    const { layer, renderer } = setup();
    layer.frame([pose('a', 10), pose('b', 20), pose('c', 30)], SHOT);
    const first = actors(renderer.scene!);
    expect(first).toHaveLength(3);
    layer.frame([pose('a', 15), pose('b', 25)], SHOT);
    const second = actors(renderer.scene!);
    expect(second).toHaveLength(3);
    second.forEach((a, i) => expect(a).toBe(first[i]));
    expect(second.map((a) => a.visible)).toEqual([true, true, false]);
    layer.frame([pose('a', 1), pose('b', 2), pose('c', 3)], SHOT);
    expect(actors(renderer.scene!)).toHaveLength(3);
    expect(second[0].position.x).toBe(1);
  });

  it('draws half the crowd on the low tier', () => {
    const { layer, renderer } = setup('low');
    const c = (id: string, x: number): ActorPose => ({ ...pose(id, x), crowd: true });
    layer.frame([c('a', 1), c('b', 2), c('c', 3), c('d', 4)], SHOT);
    expect(actors(renderer.scene!).filter((a) => a.visible)).toHaveLength(2);
  });

  it('prepare builds the pool without drawing', () => {
    const { layer, renderer } = setup();
    layer.prepare([pose('a', 1), pose('b', 2)]);
    expect(renderer.render).not.toHaveBeenCalled();
    layer.frame([pose('a', 1), pose('b', 2)], SHOT);
    expect(actors(renderer.scene!)).toHaveLength(2);
  });

  it('stops drawing while the context is lost', () => {
    const { layer, renderer, canvas } = setup();
    layer.frame([pose('a', 1)], SHOT);
    const lost = canvas.listeners.get('webglcontextlost') as (e: { preventDefault(): void }) => void;
    lost({ preventDefault: () => {} });
    layer.frame([pose('a', 2)], SHOT);
    expect(renderer.render).toHaveBeenCalledTimes(1);
    (canvas.listeners.get('webglcontextrestored') as () => void)();
    layer.frame([pose('a', 3)], SHOT);
    expect(renderer.render).toHaveBeenCalledTimes(2);
  });

  it('disposes the renderer, geometries, materials, textures and listeners on stop', () => {
    const geo = vi.spyOn(BufferGeometry.prototype, 'dispose');
    const mat = vi.spyOn(Material.prototype, 'dispose');
    const tex = vi.spyOn(Texture.prototype, 'dispose');
    const { layer, renderer, canvas } = setup();
    layer.frame([pose('a', 1), pose('b', 2)], SHOT);
    const geometries = new Set<BufferGeometry>();
    const materials = new Set<Material>();
    const textures = new Set<Texture>();
    renderer.scene!.traverse((o) => {
      const m = o as Object3D & { geometry?: BufferGeometry; material?: Material };
      if (m.geometry) geometries.add(m.geometry);
      if (m.material) {
        materials.add(m.material);
        const map = (m.material as Material & { gradientMap?: Texture | null }).gradientMap;
        if (map) textures.add(map);
      }
    });
    expect(geometries.size).toBeGreaterThan(0);
    expect(textures.size).toBeGreaterThan(0);
    layer.stop();
    for (const g of geometries) expect(geo.mock.contexts).toContain(g);
    for (const m of materials) expect(mat.mock.contexts).toContain(m);
    for (const t of textures) expect(tex.mock.contexts).toContain(t);
    expect(renderer.dispose).toHaveBeenCalledTimes(1);
    expect(canvas.listeners.size).toBe(0);
    layer.frame([pose('a', 1)], SHOT);
    expect(renderer.render).toHaveBeenCalledTimes(1);
  });
});