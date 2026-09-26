import { describe, expect, it } from 'vitest';
import { Group, Mesh, PerspectiveCamera, PlaneGeometry, MeshBasicMaterial } from 'three';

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
});