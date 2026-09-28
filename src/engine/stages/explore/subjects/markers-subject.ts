import { CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, RingGeometry } from 'three';

import type { StageContext } from '../../stage-context';
import type { ExploreConfig } from '../explore-config';
import type { ExploreMarkerSpec } from '../explore-data';

export type MarkersSubjectPose = {
  screenScale: number;
};

export type MarkersSubject = {
  group: Group;
  markerCount: number;
  pickables: () => Group[];
  pokeMarker: (id: string) => void;
  pose: (params: MarkersSubjectPose) => void;
};

const TOWER = { u: 0.5, v: 0.47 };
const WEB: Array<[number, number]> = [
  [0.34, 0.24],
  [0.265, 0.33],
];
const APPS: Array<[number, number]> = [
  [0.33, 0.6],
  [0.39, 0.7],
];
const ARCADE = { u: 0.585, v: 0.24, ru: 0.165, rv: 0.175 };

function mapPoint(u: number, v: number, width: number, height: number): { x: number; y: number } {
  return { x: (u - 0.5) * width, y: (0.5 - v) * height };
}

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function layoutMarkers(
  markers: ExploreMarkerSpec[],
  width: number,
  height: number,
): Array<{ x: number; y: number }> {
  const positions: Array<{ x: number; y: number } | null> = markers.map(() => null);
  const byCategory = (category: ExploreMarkerSpec['category']) =>
    markers.map((marker, index) => ({ marker, index })).filter((row) => row.marker.category === category);

  for (const { index } of byCategory('contact')) {
    positions[index] = mapPoint(TOWER.u, TOWER.v, width, height);
  }

  const webs = byCategory('web');
  webs.forEach(({ index }, n) => {
    const spot = WEB[n % WEB.length];
    positions[index] = mapPoint(spot[0], spot[1], width, height);
  });

  const apps = byCategory('app');
  apps.forEach(({ index }, n) => {
    const spot = APPS[n % APPS.length];
    positions[index] = mapPoint(spot[0], spot[1], width, height);
  });

  const rand = seeded(18);
  const taken: Array<{ x: number; y: number }> = [];
  for (const { index } of byCategory('game')) {
    let best: { u: number; v: number; p: { x: number; y: number }; room: number } | null = null;
    for (let tries = 0; tries < 40; tries += 1) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand());
      const u = ARCADE.u + Math.cos(a) * r * ARCADE.ru;
      const v = ARCADE.v + Math.sin(a) * r * ARCADE.rv;
      const p = mapPoint(u, v, width, height);
      const room = Math.min(...taken.map((q) => Math.hypot(q.x - p.x, q.y - p.y)), 99);
      if (!best || room > best.room) best = { u, v, p, room };
    }
    if (best) {
      taken.push(best.p);
      positions[index] = best.p;
    }
  }

  return positions.map((p) => p ?? { x: 0, y: 0 });
}

export function buildMarkersSubject(
  ctx: StageContext,
  config: ExploreConfig,
  markers: ExploreMarkerSpec[],
  mapWidth: number,
  mapHeight: number,
): MarkersSubject {
  const { palette, tracker } = ctx;
  const { haloScreenPx, coreRatio } = config.markers;
  const circle = tracker.track(new CircleGeometry(0.5, 32));
  const edge = tracker.track(new RingGeometry(0.44, 0.5, 32));
  const flat = (color: string, opacity: number) =>
    tracker.track(
      new MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthTest: false,
        depthWrite: false,
        side: 2,
      }),
    );

  const glowFill = tracker.track(
    new MeshStandardMaterial({
      color: palette.accent,
      emissive: new Color(palette.accent),
      emissiveIntensity: 0.55,
      roughness: 1,
      metalness: 0,
      transparent: true,
      opacity: 1,
      depthTest: false,
      depthWrite: false,
      side: 2,
    }),
  );
  const glowHalo = tracker.track(
    new MeshStandardMaterial({
      color: palette.paper,
      emissive: new Color(palette.paper),
      emissiveIntensity: 0.2,
      roughness: 1,
      metalness: 0,
      transparent: true,
      opacity: 0.7,
      depthTest: false,
      depthWrite: false,
      side: 2,
    }),
  );

  const group = new Group();
  const placed = layoutMarkers(markers, mapWidth, mapHeight);
  const pokeScale = markers.map(() => 1);

  for (let i = 0; i < placed.length; i += 1) {
    const marker = new Group();
    marker.name = `marker-${i}`;
    marker.userData.pickId = `marker-${i}`;
    const halo = new Mesh(circle, glowHalo);
    const core = new Group();
    core.add(
      new Mesh(circle, glowFill),
      new Mesh(edge, flat(palette.ink, 1)),
    );
    core.scale.setScalar(coreRatio);
    marker.add(halo, core);
    marker.position.set(placed[i].x, placed[i].y, 0.02);
    marker.userData.halo = halo;
    marker.userData.core = core;
    group.add(marker);
  }

  const markerGroups = group.children as Group[];

  return {
    group,
    markerCount: placed.length,
    pickables: () => markerGroups,
    pokeMarker(id) {
      const match = /^marker-(\d+)$/.exec(id);
      if (!match) return;
      const index = Number(match[1]);
      if (index < 0 || index >= pokeScale.length) return;
      pokeScale[index] = 1.5;
    },
    pose({ screenScale }) {
      const size = haloScreenPx * screenScale;
      markerGroups.forEach((marker, i) => {
        marker.scale.setScalar(size * pokeScale[i]);
        if (pokeScale[i] > 1) pokeScale[i] = Math.max(1, pokeScale[i] - 0.03);
      });
    },
  };
}