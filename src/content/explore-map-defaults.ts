import { SCENE_COLOURS } from '../styles/scene-palette';
import type { ExploreMapPropKind, ExploreMapRow } from './schema/explore-map';

const zones = [
  {
    id: 'meadow',
    label: { en: 'Meadow', vi: 'Đồng cỏ' },
    color: SCENE_COLOURS.exploreZoneMeadow,
    polygon: [
      [0.08, 0.08],
      [0.52, 0.08],
      [0.52, 0.48],
      [0.08, 0.48],
    ] as [number, number][],
  },
  {
    id: 'village',
    label: { en: 'Village', vi: 'Làng' },
    color: SCENE_COLOURS.exploreZoneVillage,
    polygon: [
      [0.56, 0.08],
      [0.92, 0.08],
      [0.92, 0.52],
      [0.56, 0.52],
    ] as [number, number][],
  },
  {
    id: 'lake',
    label: { en: 'Lake', vi: 'Hồ' },
    color: SCENE_COLOURS.exploreZoneLake,
    polygon: [
      [0.08, 0.56],
      [0.48, 0.56],
      [0.48, 0.92],
      [0.08, 0.92],
    ] as [number, number][],
  },
  {
    id: 'hills',
    label: { en: 'Hills', vi: 'Đồi' },
    color: SCENE_COLOURS.exploreZoneHills,
    polygon: [
      [0.56, 0.56],
      [0.92, 0.56],
      [0.92, 0.92],
      [0.56, 0.92],
    ] as [number, number][],
  },
];

const roads: [number, number][][] = [
  [
    [0.12, 0.5],
    [0.5, 0.5],
    [0.88, 0.5],
  ],
  [
    [0.5, 0.12],
    [0.5, 0.88],
  ],
];

const props: {
  kind: ExploreMapPropKind;
  u: number;
  v: number;
  scale: number;
}[] = [
  { kind: 'tree', u: 0.2, v: 0.22, scale: 1 },
  { kind: 'tree', u: 0.35, v: 0.38, scale: 0.9 },
  { kind: 'house', u: 0.72, v: 0.28, scale: 1 },
  { kind: 'rock', u: 0.78, v: 0.72, scale: 1.1 },
  { kind: 'water', u: 0.25, v: 0.72, scale: 1 },
  { kind: 'tree', u: 0.82, v: 0.82, scale: 0.85 },
];

export const defaultExploreMapRow: Pick<
  ExploreMapRow,
  'id' | 'zones' | 'roads' | 'props' | 'model_path' | 'published'
> = {
  id: 'main',
  zones,
  roads,
  props,
  model_path: null,
  published: true,
};