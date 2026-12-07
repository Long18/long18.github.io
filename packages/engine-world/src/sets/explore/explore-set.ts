import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  Group,
  Mesh,
  type InstancedMesh,
  PerspectiveCamera,
  Raycaster,
  Vector2,
  type Object3D,
} from 'three';

import { projectCoverSrc } from '@long18/stages/project-cover-src';
import { effectiveFov } from '@long18/engine-world/camera-shot';
import type { WorldSet, WorldSetContext } from '@long18/engine-world/sets/world-set';
import { buildCodeMap } from '@long18/engine-world/sets/explore/explore-map-mesh';
import { createExploreMaterials } from '@long18/engine-world/sets/explore/explore-map-materials';
import { exploreModelPublicUrl } from '@long18/engine-world/sets/explore/explore-media-url';
import { explorePanBridgeRef } from '@long18/engine-world/sets/explore/explore-pan-bridge';
import { exploreMode } from '@long18/stages/explore/explore-mode';
import { exploreOpenPinRef } from '@long18/stages/explore/explore-open-pin';
import { buildExploreBuilding, disposeBuildingGeometry, type ExploreBuilding } from '@long18/engine-world/sets/explore/explore-building';
import { buildingKindFor } from '@long18/engine-world/sets/explore/explore-building-geometry';
import { exploreMapData } from '@long18/engine-world/sets/explore/explore-map-data';
import { buildMilestone, disposeMilestoneGeometry, PLATE_PX_NARROW, PLATE_PX_WIDE, PLATE_UP, PLATE_W, type ExploreMilestone } from '@long18/engine-world/sets/explore/explore-milestone';
import { pinScaleAt, screenScaleAt } from '@long18/engine-world/sets/explore/explore-pin-scale';
import { narrowSignGoal } from '@long18/engine-world/sets/explore/explore-sign-goal';
import { SIGN_FULL } from '@long18/engine-world/sets/explore/explore-sign-lod';
import { exploreTilt } from '@long18/engine-world/sets/explore/explore-map-uv';
import { ACCENT_FALLBACK, CATEGORY_ACCENT } from '@long18/engine-world/sets/explore/explore-palette';
import { exploreTown } from '@long18/engine-world/sets/explore/explore-town';
import { HARBOUR, HILLTOP } from '@long18/engine-world/sets/explore/explore-road-curve';
import { setExplorePicker } from '@long18/engine-world/sets/explore/explore-pick';
import { disposeTextureCache } from '@long18/engine-world/sets/explore/explore-texture-cache';

const loader = new GLTFLoader();
const ndc = new Vector2();
const ray = new Raycaster();
const pickCam = new PerspectiveCamera();

function disposeTree(root: Object3D) {
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (mesh.isMesh) {
      if ((node as InstancedMesh).isInstancedMesh) (node as InstancedMesh).dispose();
      mesh.geometry?.dispose();
      const mat = mesh.material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat?.dispose();
    }
  });
}

function build(ctx: WorldSetContext): WorldSet {
  const low = ctx.tier === 'low';
  const mats = createExploreMaterials(!low);
  const root = new Group();
  const ground = new Group();
  const pins = new Group();
  root.add(ground, pins);
  const data = exploreMapData(ctx.snapshot);
  const town = exploreTown(ctx.snapshot);
  const projects = new Map(ctx.snapshot.projects.map((p) => [p.id, p]));
  const slugs = new Map(ctx.snapshot.categories.map((c) => [c.id, c.slug]));
  // Props keep clear of buildings, year posts, the pier and the hilltop.
  const feet: [number, number][] = [
    ...town.spots.map((s) => [s.x, s.z] as [number, number]),
    ...town.posts.map((p) => [p.x, p.z] as [number, number]),
    [HILLTOP[0], HILLTOP[1]],
    [HARBOUR[0] - 2, HARBOUR[1]],
    [HARBOUR[0] - 2, HARBOUR[1] + 3],
  ];
  const map = buildCodeMap(ground, data.zones, [town.curve], data.props, feet, mats, low);
  const pickMeshes: Mesh[] = [];
  const built: ExploreBuilding[] = [];
  const footY: number[] = [];
  for (const spot of town.spots) {
    const project = projects.get(spot.id)!;
    const slug = slugs.get(project.category_id) ?? '';
    const accent = CATEGORY_ACCENT[slug] ?? ACCENT_FALLBACK;
    const one = buildExploreBuilding(spot, buildingKindFor(slug), projectCoverSrc(project), accent, mats);
    footY.push(map.groundAt(spot.x, spot.z));
    pins.add(one.root);
    pickMeshes.push(one.pick);
    built.push(one);
  }
  const marks: ExploreMilestone[] = town.posts.map((post) => buildMilestone(post, mats));
  const markY = marks.map((m) => map.groundAt(m.world.x, m.world.z));
  marks.forEach((m) => pins.add(m.root));
  // Newest first: the recent stretch keeps its full boards when signs crowd on a narrow screen.
  const priority = built.map((_, i) => built.length - 1 - i);
  const sig = new Array<number>(10).fill(Number.NaN);
  let lodGoal: number[] = built.map(() => SIGN_FULL);
  let modelAbort = false;
  const modelUrl = exploreModelPublicUrl(data.model_path);
  if (modelUrl) {
    loader.load(
      modelUrl,
      (gltf) => {
        if (modelAbort) {
          disposeTree(gltf.scene);
          return;
        }
        ground.visible = false;
        gltf.scene.position.y = 0;
        root.add(gltf.scene);
      },
      undefined,
      () => {
        ground.visible = true;
      },
    );
  }
  const pick = (ndcX: number, ndcY: number) => {
    const bridge = explorePanBridgeRef.current;
    if (!bridge || pickMeshes.length === 0) return null;
    const { shot, bounds } = bridge;
    pickCam.aspect = bounds.w / Math.max(1, bounds.h);
    pickCam.fov = effectiveFov(shot, pickCam.aspect);
    pickCam.updateProjectionMatrix();
    pickCam.position.set(shot.position[0], shot.position[1], shot.position[2]);
    pickCam.lookAt(shot.target[0], shot.target[1], shot.target[2]);
    pickCam.updateMatrixWorld();
    ndc.x = ndcX;
    ndc.y = ndcY;
    ray.setFromCamera(ndc, pickCam);
    const hit = ray.intersectObjects(pickMeshes, false)[0];
    return (hit?.object.userData.projectId as string | undefined) ?? null;
  };
  setExplorePicker(pick);
  return {
    root,
    update(_t, time, _hold, speed = 0) {
      root.visible = exploreMode.current === 'map'; // the card floor covers the town: do not draw it
      if (!root.visible) return;
      const bridge = explorePanBridgeRef.current;
      const open = exploreOpenPinRef.world;
      const lift = speed * 0.04;
      const pitch = bridge ? exploreTilt(bridge.bounds.w) : 0;
      if (bridge) {
        const { shot, bounds } = bridge;
        const narrow = bounds.w < 768;
        const openIdx = open ? built.findIndex((b) => Math.abs(open.x - b.world.x) < 0.01 && Math.abs(open.z - b.world.z) < 0.01) : -1;
        const now = [...shot.position, ...shot.target, bounds.w, bounds.h, openIdx];
        if (now.some((v, j) => v !== sig[j])) {
          now.forEach((v, j) => (sig[j] = v));
          if (!narrow) lodGoal = built.map(() => SIGN_FULL);
          else {
            const feet = (list: { world: { x: number; z: number } }[], ys: number[]) => list.map((o, i) => ({ x: o.world.x, z: o.world.z, y: ys[i]! }));
            lodGoal = narrowSignGoal(shot, bounds, feet(built, footY), feet(marks, markY), priority, openIdx);
          }
        }
      }
      for (let i = 0; i < built.length; i += 1) {
        const one = built[i]!;
        const { x, z } = one.world;
        const goal = open && Math.abs(open.x - x) < 0.01 && Math.abs(open.z - z) < 0.01 ? 1 : 0;
        one.open += (goal - one.open) * 0.3;
        one.halo.visible = one.open > 0.5;
        if (bridge) one.sign.rotation.x = -pitch;
        const k = bridge ? pinScaleAt(bridge.shot, bridge.bounds, x, footY[i]!, z) : 1;
        one.root.scale.setScalar(k);
        one.lod += (lodGoal[i]! - one.lod) * 0.35;
        const shown = one.lod > 0.05;
        one.sign.visible = shown;
        one.legs.visible = shown && one.lod > 0.6;
        one.sign.scale.setScalar(Math.max(0.01, one.lod));
        one.body.scale.setScalar((Math.min(0.9 * Math.sqrt(k), 1.3) * (bridge && bridge.bounds.w < 768 ? 0.6 : 1)) / k);
        one.body.position.y = one.open * 0.3;
        one.root.position.y = footY[i]! + lift;
      }
      for (let i = 0; i < marks.length; i += 1) {
        const m = marks[i]!;
        const px = bridge && bridge.bounds.w < 768 ? PLATE_PX_NARROW : PLATE_PX_WIDE;
        if (bridge) m.plate.rotation.x = -pitch;
        m.root.scale.setScalar(bridge ? screenScaleAt(bridge.shot, bridge.bounds, m.world.x, markY[i]!, m.world.z, px, PLATE_W, PLATE_UP) : 1);
        m.root.position.y = markY[i]!;
      }
      for (const s of map.spin) s.rotation.z = time * 0.7;
    },
    dispose() {
      modelAbort = true;
      setExplorePicker(null);
      disposeTextureCache();
      disposeBuildingGeometry();
      disposeMilestoneGeometry();
      for (const m of marks) m.dispose();
      mats.dispose();
      disposeTree(root);
    },
  };
}

const exploreSet = { stageId: 'explore', build } satisfies { stageId: string; build: typeof build };
export default exploreSet;