import { describe, expect, it, vi } from 'vitest';
import { Group, Mesh, PerspectiveCamera, PlaneGeometry, MeshBasicMaterial, Raycaster } from 'three';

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

  it('pokeMain hits the first pickable', () => {
    const first = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    first.userData.pickId = 'main';
    const second = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xcccccc }),
    );
    second.userData.pickId = 'other';
    const poke = vi.fn();
    const touch = createSubjectTouch();
    touch.bindView({ pickables: () => [first, second], poke }, false);

    touch.pokeMain();
    expect(poke).toHaveBeenCalledWith('main');
  });

  it('pokes the pick at pointer down, not stale hover from the last frame', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 5);
    const mesh = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    mesh.userData.pickId = 'hero';
    const poke = vi.fn();
    let pickables: Mesh[] = [mesh];
    const touch = createSubjectTouch();
    touch.bindView({ pickables: () => pickables, poke }, false);

    touch.pointerMove(0, 0);
    touch.frame(0, camera);
    pickables = [];
    touch.pointerDown(0, 0);
    touch.pointerUp();
    expect(poke).not.toHaveBeenCalled();
  });

  it('re-grab after ease-back restores rest yaw without drift', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 5);
    const mesh = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    mesh.userData.pickId = 'hero';
    mesh.rotation.y = 0.5;
    const touch = createSubjectTouch();
    touch.bindView({ pickables: () => [mesh], poke: vi.fn() }, false);

    const restYaw = mesh.rotation.y;
    touch.frame(0, camera);
    touch.pointerDown(0, 0);
    touch.pointerMove(0.2, 0);
    touch.pointerUp();
    for (let i = 0; i < 120; i += 1) touch.frame(1 / 60, camera);

    touch.pointerDown(0, 0);
    touch.pointerUp();
    expect(Math.abs(mesh.rotation.y - restYaw)).toBeLessThan(0.02);
  });

  it('restores hover lift and rest yaw on bindView', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 5);
    const mesh = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    mesh.userData.pickId = 'hero';
    const baseScale = mesh.scale.x;
    const baseY = mesh.position.y;
    const touch = createSubjectTouch();
    touch.bindView({ pickables: () => [mesh], poke: vi.fn() }, false);
    touch.pointerMove(0, 0);
    touch.frame(0, camera);
    expect(mesh.scale.x).toBeGreaterThan(baseScale);

    touch.bindView({ pickables: () => [mesh], poke: vi.fn() }, false);
    expect(mesh.scale.x).toBeCloseTo(baseScale, 5);
    expect(mesh.position.y).toBeCloseTo(baseY, 5);
  });

  it('reduced-motion arrow turn persists across frames', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    const mesh = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    mesh.userData.pickId = 'hero';
    const touch = createSubjectTouch();
    touch.bindView({ pickables: () => [mesh], poke: vi.fn() }, true);

    const before = mesh.rotation.y;
    touch.turnBy(1);
    touch.frame(1 / 60, camera);
    touch.frame(1 / 60, camera);
    expect(Math.abs(mesh.rotation.y - before)).toBeGreaterThan(0.01);
  });

  it('raycasts once per frame', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 5);
    const mesh = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    mesh.userData.pickId = 'hero';
    const touch = createSubjectTouch();
    touch.bindView({ pickables: () => [mesh], poke: vi.fn() }, false);
    const spy = vi.spyOn(Raycaster.prototype, 'intersectObjects');
    touch.pointerMove(0, 0);
    touch.frame(0, camera);
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it('turnBy changes yaw and eases back', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    const mesh = new Mesh(
      new PlaneGeometry(2, 2),
      new MeshBasicMaterial({ color: 0xffffff }),
    );
    mesh.userData.pickId = 'hero';
    const touch = createSubjectTouch();
    touch.bindView({ pickables: () => [mesh], poke: vi.fn() }, false);

    const before = mesh.rotation.y;
    touch.turnBy(1);
    expect(mesh.rotation.y).not.toBe(before);

    for (let i = 0; i < 120; i += 1) {
      touch.frame(1 / 60, camera);
    }
    expect(Math.abs(mesh.rotation.y - before)).toBeLessThan(0.08);
  });
});