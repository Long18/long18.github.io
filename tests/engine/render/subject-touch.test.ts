import { describe, expect, it, vi } from 'vitest';
import { Group, Mesh, PerspectiveCamera, PlaneGeometry, MeshBasicMaterial } from 'three';

import { createSubjectTouch } from '../../../src/engine/render/subject-touch';

describe('createSubjectTouch', () => {
  it('calls poke on click without drag', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 5);
    const plane = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    plane.userData.pickId = 'hero';
    const poke = vi.fn();
    const touch = createSubjectTouch();
    touch.bindView({ pickables: () => [plane], poke }, false);

    touch.frame(0, camera);
    touch.pointerDown(0, 0);
    touch.pointerUp();
    expect(poke).toHaveBeenCalledWith('hero');
  });

  it('skips poke when pointer moves beyond drag threshold', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 5);
    const mesh = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    mesh.userData.pickId = 'hero';
    const group = new Group();
    group.add(mesh);
    const poke = vi.fn();
    const touch = createSubjectTouch();
    touch.bindView({ pickables: () => [mesh], poke }, false);

    touch.frame(0, camera);
    touch.pointerDown(0, 0);
    touch.pointerMove(0.2, 0);
    touch.pointerUp();
    expect(poke).not.toHaveBeenCalled();
  });
});