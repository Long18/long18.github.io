import { Box3, Group, Mesh, Object3D, Vector3 } from 'three';

import type { StageContext } from '../../stage-context';
import { expandObjectBounds, fitAssembly } from '../fit-assembly';
import type { StackConfig } from '../stack-config';
import {
  buildWorkshopSubject,
  type WorkshopSubject,
} from './workshop-subject';
import { trackSceneDisposables } from '../../track-scene-disposables';

export const WORKSHOP_MODEL_KIND = 'asset-hexagon-forge';

function pickNamedPiece(root: Object3D, name: string): Object3D {
  const direct = root.children.find((child) => child.name === name);
  if (direct) return direct;
  const named = root.getObjectByName(name);
  if (named) return named;
  let fallback: Object3D | null = null;
  root.traverse((node) => {
    if (fallback) return;
    if (node.name.includes(name)) fallback = node;
  });
  return fallback ?? root;
}

function topY(object: Object3D): number {
  const box = new Box3();
  expandObjectBounds(box, object);
  return box.isEmpty() ? 0 : box.max.y;
}

/** Port `scene.js` `tile`: KayKit hex columns read better as a flat slab. */
function tileSlab(tile: Object3D): Object3D {
  const slab = tile.clone(true);
  slab.position.set(0, 0, 0);
  slab.rotation.set(0, 0, 0);
  slab.scale.set(1, 1, 1);
  slab.updateWorldMatrix(true, true);
  const bounds = new Box3();
  expandObjectBounds(bounds, slab);
  if (bounds.isEmpty()) return slab;
  const size = bounds.getSize(new Vector3());
  const footprint = Math.max(size.x, size.z);
  if (!Number.isFinite(footprint) || footprint <= 0) return slab;
  if (size.y > 1e-6 && Number.isFinite(size.y)) {
    const nextY = slab.scale.y * ((footprint * 0.18) / size.y);
    if (Number.isFinite(nextY) && nextY > 0) slab.scale.y = nextY;
  }
  return slab;
}

function tuneWorkshopMeshes(root: Object3D): void {
  root.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  });
}

export async function buildWorkshopModelSubject(
  ctx: StageContext,
  config: StackConfig,
): Promise<WorkshopSubject> {
  if (!ctx.assets) return buildWorkshopSubject(ctx, config);

  try {
    const hexRoot = await ctx.assets.model('hexagon');
    trackSceneDisposables(ctx, hexRoot);

    const tile = tileSlab(pickNamedPiece(hexRoot, 'hex_grass'));
    trackSceneDisposables(ctx, tile);
    const forge = pickNamedPiece(hexRoot, 'building_blacksmith_yellow').clone(true);
    trackSceneDisposables(ctx, forge);
    forge.position.y = topY(tile);

    const inner = new Group();
    inner.add(tile, forge);
    const bounds = new Box3();
    expandObjectBounds(bounds, inner);
    if (bounds.isEmpty()) return buildWorkshopSubject(ctx, config);

    tuneWorkshopMeshes(inner);
    const fitted = fitAssembly(inner);
    if (fitted.unit <= 0 || !workshopScalesFinite(fitted.group)) {
      return buildWorkshopSubject(ctx, config);
    }
    const unitScale = fitted.group.scale.x;
    if (!Number.isFinite(unitScale) || unitScale < 1e-4) {
      return buildWorkshopSubject(ctx, config);
    }
    fitted.group.updateWorldMatrix(true, true);
    fitted.group.scale.setScalar(unitScale * config.workshop.scale);
    fitted.group.position.y = config.workshop.offsetY;
    fitted.group.userData.workshopKind = WORKSHOP_MODEL_KIND;
    fitted.group.userData.pickId = 'workshop-forge';
    fitted.group.frustumCulled = false;
    fitted.group.visible = true;

    const subject: WorkshopSubject = {
      group: fitted.group,
      pickTarget: fitted.group,
      pose() {
        fitted.group.visible = true;
      },
    };
    return workshopVisible(subject) ? subject : buildWorkshopSubject(ctx, config);
  } catch {
    return buildWorkshopSubject(ctx, config);
  }
}

function workshopScalesFinite(root: Object3D): boolean {
  let ok = true;
  root.traverse((node) => {
    if (!ok) return;
    const { x, y, z } = node.scale;
    const { x: px, y: py, z: pz } = node.position;
    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Number.isFinite(z) ||
      !Number.isFinite(px) ||
      !Number.isFinite(py) ||
      !Number.isFinite(pz)
    ) {
      ok = false;
    }
  });
  return ok;
}

function workshopVisible(subject: WorkshopSubject): boolean {
  if (!workshopScalesFinite(subject.group)) return false;
  let meshCount = 0;
  subject.group.traverse((node) => {
    if ((node as Mesh).isMesh) meshCount += 1;
  });
  if (meshCount === 0) return false;
  const bounds = new Box3();
  expandObjectBounds(bounds, subject.group);
  if (bounds.isEmpty()) return false;
  const size = bounds.getSize(new Vector3()).length();
  return Number.isFinite(size) && size >= 0.02;
}