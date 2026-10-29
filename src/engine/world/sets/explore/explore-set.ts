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

import { defaultExploreMapRow } from '../../../../content/explore-map-defaults';
import { explorePinUvFromIndex } from '../../../../content/explore-map-pin-layout';
import type { ContentSnapshot } from '../../../../content/snapshot/build-snapshot';
import type { ExploreMapPinRow } from '../../../../content/schema/explore-map';
import { projectCoverSrc } from '../../../stages/project-cover-src';
import { effectiveFov } from '../../camera-shot';
import type { WorldSet, WorldSetContext } from '../world-set';
import { buildCodeMap } from './explore-map-mesh';
import { createExploreMaterials } from './explore-map-materials';
import { exploreModelPublicUrl } from './explore-media-url';
import { explorePanBridgeRef } from './explore-pan-bridge';
import { exploreOpenPinRef } from '../../../stages/explore/explore-open-pin';
import { buildExplorePin, disposePinGeometry, type ExplorePin } from './explore-pin-mesh';
import { pinScaleAt } from './explore-pin-scale';
import { exploreTilt, uvToWorld } from './explore-map-uv';
import { ACCENT_FALLBACK, CATEGORY_ACCENT } from './explore-palette';
import { setExplorePicker } from './explore-pick';
import { disposeTextureCache } from './explore-texture-cache';

const loader = new GLTFLoader();
const ndc = new Vector2();
const ray = new Raycaster();
const pickCam = new PerspectiveCamera();

function mapData(snapshot: ContentSnapshot) {
  const row = snapshot.exploreMap;
  return {
    zones: row?.zones ?? defaultExploreMapRow.zones,
    roads: row?.roads ?? defaultExploreMapRow.roads,
    props: row?.props ?? defaultExploreMapRow.props,
    model_path: row?.model_path ?? defaultExploreMapRow.model_path,
  };
}

function pinRows(snapshot: ContentSnapshot): ExploreMapPinRow[] {
  if (snapshot.explorePins.length > 0) return snapshot.explorePins;
  const published = snapshot.projects.filter((p) => p.published).sort((a, b) => a.sort - b.sort);
  return published.map((p, i) => ({
    project_id: p.id,
    ...explorePinUvFromIndex(i),
    zone_id: null,
  }));
}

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
  const data = mapData(ctx.snapshot);
  const projects = new Map(ctx.snapshot.projects.map((p) => [p.id, p]));
  const slugs = new Map(ctx.snapshot.categories.map((c) => [c.id, c.slug]));
  const rows = pinRows(ctx.snapshot).filter((pin) => projects.get(pin.project_id)?.published);
  const feet = rows.map((pin) => {
    const { x, z } = uvToWorld(pin.u, pin.v);
    return [x, z] as [number, number];
  });
  const map = buildCodeMap(ground, data.zones, data.roads, data.props, feet, mats, low);
  const pickMeshes: Mesh[] = [];
  const built: ExplorePin[] = [];
  const footY: number[] = [];
  for (const pin of rows) {
    const project = projects.get(pin.project_id)!;
    const accent = CATEGORY_ACCENT[slugs.get(project.category_id) ?? ''] ?? ACCENT_FALLBACK;
    const one = buildExplorePin(pin.project_id, pin.u, pin.v, projectCoverSrc(project), accent, mats);
    footY.push(map.groundAt(one.world.x, one.world.z));
    pins.add(one.root);
    pickMeshes.push(one.pick);
    built.push(one);
  }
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
      const bridge = explorePanBridgeRef.current;
      const open = exploreOpenPinRef.world;
      const lift = speed * 0.04;
      const pitch = bridge ? exploreTilt(bridge.bounds.w) : 0;
      for (let i = 0; i < built.length; i += 1) {
        const pin = built[i]!;
        const { x, z } = pin.world;
        const goal = open && Math.abs(open.x - x) < 0.01 && Math.abs(open.z - z) < 0.01 ? 1 : 0;
        pin.open += (goal - pin.open) * 0.3;
        pin.halo.visible = pin.open > 0.5;
        if (bridge) pin.board.rotation.x = -pitch;
        const k = bridge ? pinScaleAt(bridge.shot, bridge.bounds, x, footY[i]!, z) : 1;
        pin.root.scale.setScalar(k * (1 + pin.open * 0.12));
        pin.root.position.y = footY[i]! + lift + pin.open * 0.6 * k;
      }
      for (const s of map.spin) s.rotation.z = time * 0.7;
    },
    dispose() {
      modelAbort = true;
      setExplorePicker(null);
      disposeTextureCache();
      disposePinGeometry();
      mats.dispose();
      disposeTree(root);
    },
  };
}

const exploreSet = { stageId: 'explore', build } satisfies { stageId: string; build: typeof build };
export default exploreSet;