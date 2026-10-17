import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshToonMaterial,
  Shape,
  ShapeGeometry,
} from 'three';

import type { ExploreMapProp, ExploreMapZone } from '../../../../content/schema/explore-map';

type MapZone = Pick<ExploreMapZone, 'color' | 'polygon'>;
import type { ExploreMaterials } from './explore-map-materials';
import { uvToWorld } from './explore-map-uv';

const LIFT = 0.04;
const OUTLINE = 1.04;

function withOutline(group: Group, mesh: Mesh, mats: ExploreMaterials) {
  group.add(mesh);
  if (!mats.outline) return;
  const hull = mesh.clone();
  hull.scale.setScalar(OUTLINE);
  hull.material = mats.outline;
  group.add(hull);
}

function zoneMesh(zone: MapZone, ramp: MeshToonMaterial['gradientMap']): Mesh {
  const shape = new Shape();
  zone.polygon.forEach(([u, v], i) => {
    const { x, z } = uvToWorld(u, v);
    if (i === 0) shape.moveTo(x, z);
    else shape.lineTo(x, z);
  });
  shape.closePath();
  const mesh = new Mesh(new ShapeGeometry(shape), new MeshToonMaterial({ color: zone.color, gradientMap: ramp }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = LIFT;
  return mesh;
}

function roadRibbon(points: [number, number][], mats: ExploreMaterials): Mesh {
  const half = 0.35;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let i = 0; i < points.length; i += 1) {
    const { x, z } = uvToWorld(points[i]![0], points[i]![1]);
    const prev = i > 0 ? uvToWorld(points[i - 1]![0], points[i - 1]![1]) : uvToWorld(points[i]![0], points[i]![1]);
    const next =
      i < points.length - 1 ? uvToWorld(points[i + 1]![0], points[i + 1]![1]) : uvToWorld(points[i]![0], points[i]![1]);
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = (-dz / len) * half;
    const nz = (dx / len) * half;
    left.push([x + nx, z + nz]);
    right.push([x - nx, z - nz]);
  }
  const shape = new Shape();
  left.forEach(([x, z], i) => (i === 0 ? shape.moveTo(x, z) : shape.lineTo(x, z)));
  for (let i = right.length - 1; i >= 0; i -= 1) shape.lineTo(right[i]![0], right[i]![1]);
  shape.closePath();
  const mesh = new Mesh(new ShapeGeometry(shape), mats.road);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = LIFT + 0.01;
  return mesh;
}

function treeProp(mats: ExploreMaterials, s: number): Group {
  const g = new Group();
  g.add(new Mesh(new CylinderGeometry(0.08 * s, 0.1 * s, 0.35 * s, 6), mats.paper));
  const leaf = new Mesh(new ConeGeometry(0.35 * s, 0.55 * s, 8), mats.paper);
  leaf.position.y = 0.45 * s;
  g.add(leaf);
  return g;
}

function houseProp(mats: ExploreMaterials, s: number): Group {
  const g = new Group();
  g.add(new Mesh(new BoxGeometry(0.5 * s, 0.35 * s, 0.45 * s), mats.paper));
  const roof = new Mesh(new ConeGeometry(0.42 * s, 0.28 * s, 4), mats.paper);
  roof.position.y = 0.32 * s;
  roof.rotation.y = Math.PI / 4;
  g.add(roof);
  return g;
}

function propNode(prop: ExploreMapProp, mats: ExploreMaterials): Group {
  const { x, z } = uvToWorld(prop.u, prop.v);
  const s = 0.55 * prop.scale;
  let node: Group;
  if (prop.kind === 'tree') node = treeProp(mats, s);
  else if (prop.kind === 'house') node = houseProp(mats, s);
  else if (prop.kind === 'rock') {
    node = new Group();
    node.add(new Mesh(new IcosahedronGeometry(0.22 * s, 0), mats.paper));
  } else {
    node = new Group();
    node.add(new Mesh(new BoxGeometry(0.7 * s, 0.04, 0.5 * s), new MeshToonMaterial({ color: '#9eb5c8' })));
  }
  node.position.set(x, LIFT + 0.02, z);
  return node;
}

export function buildCodeMap(
  root: Group,
  zones: MapZone[],
  roads: [number, number][][],
  props: ExploreMapProp[],
  mats: ExploreMaterials,
): Mesh[] {
  const owned: Mesh[] = [];
  const ramp = mats.paper.gradientMap;
  for (const zone of zones) {
    const mesh = zoneMesh(zone, ramp);
    owned.push(mesh);
    withOutline(root, mesh, mats);
  }
  for (const road of roads) withOutline(root, roadRibbon(road, mats), mats);
  for (const prop of props) {
    const node = propNode(prop, mats);
    root.add(node);
    if (prop.kind !== 'water') {
      for (const child of node.children) {
        if (child instanceof Mesh) withOutline(root, child, mats);
      }
    }
  }
  return owned;
}