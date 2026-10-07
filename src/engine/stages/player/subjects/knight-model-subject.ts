import { Box3, Group, Mesh, Object3D, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { assetModelUrl } from '../../../assets/asset-urls';
import { cloneModelScene } from '../../../assets/model-loader';
import type { StageContext } from '../../stage-context';
import { fitAssembly } from '../../stack/fit-assembly';
import type { PlayerConfig } from '../player-config';
import type { KnightSubject } from './knight-subject';
import { createKnightMixer, type KnightMixer } from './knight-mixer';
import { trackSceneDisposables } from '../../track-scene-disposables';

const gltfLoader = new GLTFLoader();

function pickGrassTile(hexRoot: Object3D): Object3D {
  const named = hexRoot.getObjectByName('hex_grass');
  if (named) return named;
  let fallback: Object3D | null = null;
  hexRoot.traverse((node) => {
    if (fallback) return;
    const mesh = node as Mesh;
    if (mesh.isMesh) fallback = mesh;
  });
  return fallback ?? hexRoot;
}

function topY(object: Object3D): number {
  const box = new Box3().setFromObject(object);
  return box.max.y;
}

async function knightAnimationClips(): Promise<import('three').AnimationClip[]> {
  try {
    const url = assetModelUrl('knight');
    const response = await fetch(url);
    if (!response.ok) return [];
    const buffer = await response.arrayBuffer();
    const gltf = await gltfLoader.parseAsync(buffer, url);
    return gltf.animations;
  } catch {
    return [];
  }
}

export async function buildKnightModelSubject(
  ctx: StageContext,
  config: PlayerConfig,
): Promise<KnightSubject> {
  if (!ctx.assets) throw new Error('assets required');
  const [hexRoot, knightRoot, clips] = await Promise.all([
    ctx.assets.model('hexagon'),
    ctx.assets.model('knight'),
    knightAnimationClips(),
  ]);
  trackSceneDisposables(ctx, hexRoot);
  trackSceneDisposables(ctx, knightRoot);

  const tile = pickGrassTile(hexRoot).clone(true);
  trackSceneDisposables(ctx, tile);
  tile.position.set(0, 0, 0);
  // Port `scene.js` `tile`: the pack's hex columns read better as a flat slab.
  const size = new Box3().setFromObject(tile).getSize(new Vector3());
  if (size.y > 1e-6) tile.scale.y *= (Math.max(size.x, size.z) * 0.18) / size.y;
  const knight = cloneModelScene(knightRoot);
  trackSceneDisposables(ctx, knight);

  const ground = topY(tile);
  knight.position.y = ground;

  const actor = new Group();
  actor.add(tile, knight);
  // Port `fit`: the knight and tile fit a sphere of radius 1, so `sizeShare × unit` sizes them.
  const fitted = fitAssembly(actor);
  if (fitted.unit <= 0) throw new Error('knight has no bounds');
  fitted.group.rotation.x = 0.12;

  const group = new Group();
  group.name = 'knight';
  group.userData.pickId = 'knight';
  group.add(fitted.group);
  group.visible = false;

  const mixer: KnightMixer | null = createKnightMixer(knight, clips);
  let progress = 0;

  return {
    group,
    pose({ meetX, meetY, grown, turnY, hopY, unit, tileWobble }) {
      const scale = Math.max(grown, 0.001) * config.knight.sizeShare * unit;
      group.visible = grown > 0.001;
      group.position.set(meetX, meetY, 0);
      group.scale.setScalar(scale);
      knight.rotation.y = turnY;
      tile.rotation.y = tileWobble;
      knight.position.y = ground + hopY * fitted.unit;
    },
    tick(dt, speed) {
      mixer?.tick(dt, speed);
      mixer?.maybeCheerAtProgress(progress, config.knight.cheerAt);
    },
    cheer() {
      mixer?.cheer();
    },
    setProgress(p: number) {
      progress = p;
    },
    dispose() {
      mixer?.dispose();
    },
  };
}