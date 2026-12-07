import { PerspectiveCamera, Scene, WebGLRenderer } from 'three';

import { createPropKit, type PropSlot } from '@long18/engine-world/actors/actor-props';
import type { ActorPose } from '@long18/engine-world/actors/actor-types';
import { buildJellyPerson, type JellyPerson } from '@long18/engine-world/actors/build-jelly-person';
import { cameraRay, type WorldRay } from '@long18/engine-world/loader-game/camera-ray';
import { createJellyKit, JELLY } from '@long18/engine-world/actors/jelly-kit';
import { applyJointPose, HAND_REACH, TURN } from '@long18/engine-world/actors/jelly-person';
import { jointPose } from '@long18/engine-world/actors/joint-pose';
import { effectiveFov, type CameraShot } from '@long18/engine-world/camera-shot';
import { createGroundPlane, createGroundTexture, disposeGroundPlane } from '@long18/engine-world/ground-texture';
import { createLateTextureWarmer, warmGpu } from '@long18/engine-world/warm-gpu';
import { screenToGround } from '@long18/engine-world/screen-to-ground';
import { lightWorld, PAPER } from '@long18/engine-world/world-lights';
import { createSetHost } from '@long18/engine-world/sets/set-host';
import type { WorldSetContext } from '@long18/engine-world/sets/world-set';

const ACTOR_WORLD_HEIGHT = 2;
export type WorldRenderer = {
  setPixelRatio(ratio: number): void;
  setSize(w: number, h: number, updateStyle?: boolean): void;
  render(scene: Scene, camera: PerspectiveCamera): void;
  dispose(): void;
  setClearAlpha?(alpha: number): void;
};

export type WorldLayerOptions = {
  tier: 'high' | 'medium' | 'low';
  makeRenderer?: (canvas: HTMLCanvasElement) => WorldRenderer;
  sets?: Omit<WorldSetContext, 'tier' | 'ground' | 'camera' | 'clear'>;
};

type Actor = { person: JellyPerson; slot: PropSlot };

const webgl = (canvas: HTMLCanvasElement): WorldRenderer => {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true }); // alpha: a set may let the page show through
  r.setClearColor(PAPER, 1);
  return r;
};

const applyCamera = (camera: PerspectiveCamera, shot: CameraShot, aspect: number) => {
  camera.fov = effectiveFov(shot, aspect);
  camera.aspect = aspect;
  camera.position.set(shot.position[0], shot.position[1], shot.position[2]);
  camera.lookAt(shot.target[0], shot.target[1], shot.target[2]);
  if (shot.roll) camera.rotateZ(shot.roll);
  camera.updateProjectionMatrix();
};

/** Persistent perspective world: ground, fog, jelly actors and props. */
export function createWorldLayer(canvas: HTMLCanvasElement, opts: WorldLayerOptions) {
  const low = opts.tier === 'low';
  const shadows = !low;
  const renderer = (opts.makeRenderer ?? webgl)(canvas);
  const scene = new Scene();
  lightWorld(scene, shadows);
  const groundTex = createGroundTexture();
  const ground = createGroundPlane(groundTex, shadows);
  scene.add(ground);
  const camera = new PerspectiveCamera(35, 1, 0.1, 800); // far enough for Zero's stage-3 flight, which works 20x larger
  scene.add(camera); // sets may hang screen-space layers on it (Zero parents its shards and backdrops to the camera)
  const kit = createJellyKit(!low);
  const props = createPropKit();
  const clear = { alpha: 1 };
  const sets = opts.sets ? createSetHost(scene, { ...opts.sets, tier: opts.tier, ground, camera, clear }) : null;
  const lateTextures =
    typeof (renderer as WebGLRenderer).initTexture === 'function'
      ? createLateTextureWarmer(renderer as WebGLRenderer, scene)
      : null;
  const pool: Actor[] = [];
  const joint = jointPose('idle', 0);
  const scratch: CameraShot = { position: [0, 9, 16], target: [0, 1, 0], fov: 35 };
  let root: Element | null = null;
  let secOx = 0;
  let secOy = 0;
  let lost = false;
  let stopped = false;
  let drawn = 0;

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const box = canvas.getBoundingClientRect();
    const sec = root?.getBoundingClientRect() ?? box;
    secOx = sec.left - box.left;
    secOy = sec.top - box.top;
    renderer.setPixelRatio(low ? 1 : Math.min(globalThis.devicePixelRatio ?? 1, 2));
    renderer.setSize(w, h, false);
    applyCamera(camera, scratch, w / h || 1);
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
      for (const mesh of person.skin) mesh.castShadow = shadows;
      pool[i] = { person, slot: props.mount(person.prop) };
      scene.add(person.root);
    }
    return pool[i];
  };

  const groundAt = (pose: ActorPose) =>
    pose.world ?? screenToGround(camera, canvas.clientWidth, canvas.clientHeight, secOx, secOy, pose.x, pose.y);

  const place = (actor: Actor, pose: ActorPose) => {
    const { person, slot } = actor;
    jointPose(pose.action, pose.phase, joint);
    applyJointPose(person, joint, pose);
    const { x, z } = groundAt(pose);
    person.root.position.set(x, pose.world?.y ?? 0, z);
    person.root.scale.setScalar(pose.scale * ACTOR_WORLD_HEIGHT);
    const material = kit.colors[pose.color];
    for (const mesh of person.skin) mesh.material = material;
    props.set(slot, pose.prop);
    person.prop.visible = pose.prop !== undefined;
    if (!pose.prop) return;
    const a = joint.armR;
    const hx = HAND_REACH * Math.sin(a) * Math.cos(TURN) - JELLY.arm.z * Math.sin(TURN);
    const hy = JELLY.hip + joint.bodyY + JELLY.arm.shoulder - HAND_REACH * Math.cos(a);
    person.prop.position.set(pose.facing * hx, hy - props.half(pose.prop) * Math.cos(a), 0.4);
  };

  const layout = (poses: readonly ActorPose[]): number => {
    let n = 0;
    let crowd = 0;
    for (let i = 0; i < poses.length; i += 1) {
      if (low && poses[i].crowd && (crowd += 1) % 2 === 0) continue;
      place(actorAt(n), poses[i]);
      n += 1;
    }
    for (let i = n; i < pool.length; i += 1) pool[i].person.root.visible = false;
    return n;
  };

  return {
    show(stageId: string, section: Element) {
      root = section;
      sets?.show(stageId);
      resize();
    },
    prepare(poses: readonly ActorPose[]) {
      if (stopped) return;
      layout(poses);
      for (const actor of pool) actor.person.root.visible = false;
    },
    prewarm(stageId: string) {
      if (!sets) return;
      const after = () => {
        if (stopped || lost) return;
        applyCamera(camera, scratch, canvas.clientWidth / canvas.clientHeight || 1);
        const gl = renderer as WebGLRenderer;
        if (typeof gl.compile === 'function') warmGpu(gl, scene, camera);
      };
      sets.prewarm(stageId, after);
    },
    frame(poses: readonly ActorPose[], shot: CameraShot, t = 0, time = 0, hold = 0, speed = 0) {
      if (stopped || lost) return;
      applyCamera(camera, shot, canvas.clientWidth / canvas.clientHeight || 1);
      sets?.update(t, time, hold, speed);
      const n = layout(poses);
      if (n === 0 && drawn === 0 && !sets) return;
      drawn = n;
      lateTextures?.step();
      renderer.setClearAlpha?.(clear.alpha);
      renderer.render(scene, camera);
    },
    resize,
    /** World ray through a viewport point, for picking actors. */
    pointerRay: (x: number, y: number, out: WorldRay) => cameraRay(camera, canvas, x, y, out),
    stop() {
      if (stopped) return;
      stopped = true;
      observer?.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      sets?.dispose();
      kit.dispose();
      props.dispose();
      groundTex.dispose();
      disposeGroundPlane(ground);
      renderer.dispose();
      scene.clear();
      pool.length = 0;
    },
  };
}

export type WorldLayer = ReturnType<typeof createWorldLayer>;