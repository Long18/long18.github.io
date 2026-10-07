const base = () => {
  const raw = import.meta.env.BASE_URL ?? '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
};

export type AssetModelId = 'hand' | 'knight' | 'hexagon';

export type AssetTextureId =
  | 's1-sky'
  | 's1-hills-far'
  | 's1-hills-near'
  | 's1-foreground'
  | 's2-backdrop'
  | 's2-pane-heroic-defense'
  | 's2-pane-ice-breaking-battle'
  | 's2-pane-melody-connect'
  | 's3-tunnel'
  | 'clouds-atlas'
  | 'town-map';

export type AssetId = AssetModelId | AssetTextureId;

const MODEL_PATH: Record<AssetModelId, string> = {
  hand: 'models/godot-xr-hand.glb',
  knight: 'models/kaykit-knight.glb',
  hexagon: 'models/kaykit-hexagon.glb',
};

const TEXTURE_PATH: Record<AssetTextureId, string> = {
  's1-sky': 'art/s1-sky.jpg',
  's1-hills-far': 'art/s1-hills-far.png',
  's1-hills-near': 'art/s1-hills-near.png',
  's1-foreground': 'art/s1-foreground.png',
  's2-backdrop': 'art/s2-backdrop.jpg',
  's2-pane-heroic-defense': 'art/s2-pane-heroic-defense.jpg',
  's2-pane-ice-breaking-battle': 'art/s2-pane-ice-breaking-battle.jpg',
  's2-pane-melody-connect': 'art/s2-pane-melody-connect.jpg',
  's3-tunnel': 'art/s3-tunnel.jpg',
  'clouds-atlas': 'art/clouds-atlas.jpg',
  'town-map': 'art/town-map.jpg',
};

export function assetModelUrl(id: AssetModelId): string {
  return `${base()}${MODEL_PATH[id]}`;
}

export function assetTextureUrl(id: AssetTextureId): string {
  return `${base()}${TEXTURE_PATH[id]}`;
}

export function isAssetModelId(id: AssetId): id is AssetModelId {
  return id in MODEL_PATH;
}

/** Relative paths under `public/` for every model and texture id in loader config. */
export function listConfiguredPublicAssetRelPaths(): readonly string[] {
  return [...Object.values(MODEL_PATH), ...Object.values(TEXTURE_PATH)];
}

export const ASSET_MODEL_IDS = Object.keys(MODEL_PATH) as AssetModelId[];

export const ASSET_TEXTURE_IDS = Object.keys(TEXTURE_PATH) as AssetTextureId[];