import { describe, expect, it } from 'vitest';
import { vi } from 'vitest';
import { Group, Mesh, PerspectiveCamera, PlaneGeometry, MeshBasicMaterial, Raycaster } from 'three';

import { createPickSubject } from '../../../src/engine/input/pick-subject';

describe('createPickSubject', () => {
  it('raycasts from normalised pointer to pickable roots', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 5);
    const pick = createPickSubject();
    const plane = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    plane.position.set(0, 0, 0);
    plane.userData.pickId = 'hero';
    const root = new Group();
    root.add(plane);

    const hit = pick.pick(camera, 0, 0, [plane]);
    expect(hit?.id).toBe('hero');
    expect(hit?.object).toBe(plane);
  });

  it('reuses the intersect buffer across picks', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 5);
    const pick = createPickSubject();
    const plane = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    plane.userData.pickId = 'hero';
    const spy = vi.spyOn(Raycaster.prototype, 'intersectObjects');
    pick.pick(camera, 0, 0, [plane]);
    pick.pick(camera, 0, 0, [plane]);
    const results = spy.mock.calls[0][2];
    expect(results).toBe(spy.mock.calls[1][2]);
    spy.mockRestore();
  });
});