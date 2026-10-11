import { AmbientLight, DirectionalLight, OrthographicCamera, Scene, WebGLRenderer } from 'three';

import type { ActorPose } from './actor-types';
import { createPropKit, type PropSlot } from './actor-props';
import { buildJellyPerson, type JellyPerson } from './build-jelly-person';
import { createJellyKit, JELLY } from './jelly-kit';
import { applyJointPose, HAND_REACH, TURN } from './jelly-person';
import { jointPose } from './joint-pose';

/** The part of `WebGLRenderer` the layer uses; tests inject a fake. */
export type ActorRenderer = {
  setPixelRatio(ratio: number): void;
  setSize(w: number, h: number, updateStyle?: boolean): void;
  render(scene: Scene, camera: OrthographicCamera): void;
  dispose(): void;
};

export type ActorLayerOptions = {
  tier: 'high' | 'medium' | 'low';
  makeRenderer?: (canvas: HTMLCanvasElement) => ActorRenderer;
};

/** Actors at or above this scale are never thinned on tier `low`; keep it above the largest crowd scale (`CROWD_SCALE` 1.1) and below the trio and walker. */
const CROWD_MAX_SCALE = 1.2;

type Actor = { person: JellyPerson; slot: PropSlot };

const webgl = (canvas: HTMLCanvasElement): ActorRenderer => {
  const r = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  r.setClearColor(0x000000, 0);
  return r;
};

/** One transparent canvas of jelly people over the stage host; 1 world unit = 1 CSS px, origin at the shown section's top-left. Throws when WebGL is missing. */
export function createActorLayer(canvas: HTMLCanvasElement, opts: ActorLayerOptions) {
  const low = opts.tier === 'low';
  const renderer = (opts.makeRenderer ?? webgl)(canvas);
  const scene = new Scene();
  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(-1, 2, 3);
  scene.add(new AmbientLight(0xffffff, 1.1), sun);
  const camera = new OrthographicCamera(0, 1, 0, -1, 1, 10000);
  camera.position.z = 5000;
  const kit = createJellyKit(!low);
  const props = createPropKit();
  const pool: Actor[] = [];
  const joint = jointPose('idle', 0);
  let root: Element | null = null;
  let lost = false;
  let stopped = false;
  let drawn = 0;

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const box = canvas.getBoundingClientRect();
    const sec = root?.getBoundingClientRect() ?? box;
    const ox = sec.left - box.left;
    const oy = sec.top - box.top;
    renderer.setPixelRatio(low ? 1 : Math.min(globalThis.devicePixelRatio ?? 1, 2));
    renderer.setSize(w, h, false);
    camera.left = -ox;
    camera.right = w - ox;
    camera.top = oy;
    camera.bottom = oy - h;
    camera.updateProjectionMatrix();
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
  };
  const onRestored = () => {
    lost = false;
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
  observer?.observe(canvas);
  resize();

  const actorAt = (i: number): Actor => {
    if (!pool[i]) {
      const person = buildJellyPerson(kit);
      pool[i] = { person, slot: props.mount(person.prop) };
      scene.add(person.root);
    }
    return pool[i];
  };

  const place = (actor: Actor, pose: ActorPose, z: number) => {
    const { person, slot } = actor;
    jointPose(pose.action, pose.phase, joint);
    applyJointPose(person, joint, pose);
    person.root.position.z = z;
    const material = kit.colors[pose.color];
    for (const mesh of person.skin) mesh.material = material;
    props.set(slot, pose.prop);
    person.prop.visible = pose.prop !== undefined;
    if (!pose.prop) return;
    // Hand of the front arm seen through the 3/4 turn, ignoring body tilt; the prop sits above the hand when the arm is up.
    const a = joint.armR;
    const hx = HAND_REACH * Math.sin(a) * Math.cos(TURN) - JELLY.arm.z * Math.sin(TURN);
    const hy = JELLY.hip + joint.bodyY + JELLY.arm.shoulder - HAND_REACH * Math.cos(a);
    person.prop.position.set(pose.facing * hx, hy - props.half(pose.prop) * Math.cos(a), 0.4);
  };

  const layout = (poses: readonly ActorPose[]): number => {
    let n = 0;
    let z = 0;
    for (let i = 0; i < poses.length; i += 1) {
      // tier low: half the crowd; big (front) actors always stay
      if (low && i % 2 === 1 && poses[i].scale < CROWD_MAX_SCALE) continue;
      place(actorAt(n), poses[i], z);
      z += 64 * poses[i].scale;
      n += 1;
    }
    for (let i = n; i < pool.length; i += 1) pool[i].person.root.visible = false;
    return n;
  };

  return {
    /** Aligns the camera origin with the shown stage section. */
    show(_stageId: string, section: Element) {
      root = section;
      resize();
    },
    /** Grows the pool and builds prop textures for `poses` ahead of the frames; draws nothing. */
    prepare(poses: readonly ActorPose[]) {
      if (stopped) return;
      layout(poses);
      for (const actor of pool) actor.person.root.visible = false;
    },
    frame(poses: readonly ActorPose[]) {
      if (stopped || lost) return;
      const n = layout(poses);
      if (n === 0 && drawn === 0) return;
      drawn = n;
      renderer.render(scene, camera);
    },
    resize,
    stop() {
      if (stopped) return;
      stopped = true;
      observer?.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      kit.dispose();
      props.dispose();
      renderer.dispose();
      scene.clear();
      pool.length = 0;
    },
  };
}

export type ActorLayer = ReturnType<typeof createActorLayer>;
