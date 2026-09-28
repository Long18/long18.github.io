import { Box3, Group, Mesh, Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { assetModelUrl } from '../../../assets/asset-urls';
import { cloneModelScene } from '../../../assets/model-loader';
import type { StageContext } from '../../stage-context';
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
  const knight = cloneModelScene(knightRoot);
  trackSceneDisposables(ctx, knight);

  const ground = topY(tile);
  knight.position.y = ground;

  const actor = new Group();
  actor.add(tile, knight);

  const group = new Group();
  group.name = 'knight';
  group.userData.pickId = 'knight';
  group.add(actor);
  group.visible = false;

  const mixer: KnightMixer | null = createKnightMixer(knight, clips);
  let progress = 0;

  return {
    group,
    pose({ meetX, meetY, grown, turnY, hopY, unit, tileWobble }) {
      const scale = Math.max(grown, 0.001) * config.knight.sizeShare * unit;
      group.visible = grown > 0.001;
      group.position.set(meetX, meetY - 0.02 * unit, 0);
      group.scale.setScalar(scale);
      actor.rotation.y = turnY;
      tile.rotation.y = tileWobble;
      actor.position.y = hopY;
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