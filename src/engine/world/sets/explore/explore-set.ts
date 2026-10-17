import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  Group,
  Mesh,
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
import type { WorldSet, WorldSetContext } from '../world-set';
import { buildCodeMap } from './explore-map-mesh';
import { createExploreMaterials } from './explore-map-materials';
import { exploreModelPublicUrl } from './explore-media-url';
import { explorePanBridgeRef } from './explore-pan-bridge';
import { buildExplorePin } from './explore-pin-mesh';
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
      mesh.geometry?.dispose();
      const mat = mesh.material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat?.dispose();
    }
  });
}

function build(ctx: WorldSetContext): WorldSet {
  const outline = ctx.tier !== 'low';
  const mats = createExploreMaterials(outline);
  const root = new Group();
  const ground = new Group();
  const pins = new Group();
  root.add(ground, pins);
  const data = mapData(ctx.snapshot);
  const zoneOwned: Mesh[] = buildCodeMap(ground, data.zones, data.roads, data.props, mats);
  const pickMeshes: Mesh[] = [];
  const projects = new Map(ctx.snapshot.projects.map((p) => [p.id, p]));
  const pinRoots: Group[] = [];
  for (const pin of pinRows(ctx.snapshot)) {
    const project = projects.get(pin.project_id);
    if (!project?.published) continue;
    const built = buildExplorePin(pin.project_id, pin.u, pin.v, projectCoverSrc(project), mats);
    pins.add(built.root);
    pickMeshes.push(built.pick);
    pinRoots.push(built.root);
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
    pickCam.fov = shot.fov;
    pickCam.aspect = bounds.w / Math.max(1, bounds.h);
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
    update(_t, _time, _hold, speed = 0) {
      const lift = speed * 0.04;
      for (const pin of pinRoots) pin.position.y = lift;
    },
    dispose() {
      modelAbort = true;
      setExplorePicker(null);
      disposeTextureCache();
      for (const mesh of zoneOwned) mesh.geometry.dispose();
      mats.dispose();
      disposeTree(root);
    },
  };
}

const exploreSet = { stageId: 'explore', build } satisfies { stageId: string; build: typeof build };
export default exploreSet;