import {
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshToonMaterial,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
} from 'three';

import { projectCoverSrc } from '../../../stages/project-cover-src';
import { shippedProjects } from '../../../stages/shipped/shipped-projects';
import { shippedMark } from '../../../stages/shipped/shipped-vars';
import { createJellyKit } from '../../actors/jelly-kit';
import { JELLY } from '../../actors/jelly-kit';
import type { WorldSet, WorldSetContext } from '../world-set';
import { SHELF, shelfBoardX, shelfWidth } from './shipped-shelf-layout';

const PAPER = '#f4f3ef';
const INK = '#14140f';

function roundedRect(w: number, h: number, r: number): Shape {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function coverCrop(texture: Texture, w: number, h: number): void {
  const img = texture.image as { width: number; height: number };
  const ratio = (img.width / img.height) / (w / h);
  if (ratio > 1) texture.repeat.set(1 / ratio, 1);
  else texture.repeat.set(1, ratio);
  texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2);
}

function inkMesh(
  geo: BoxGeometry,
  color: string,
  ramp: Texture | null,
  hullMat: MeshBasicMaterial | null,
) {
  const mat = new MeshToonMaterial({ color, gradientMap: ramp });
  const mesh = new Mesh(geo, mat);
  if (hullMat) {
    const hull = new Mesh(geo, hullMat);
    hull.scale.setScalar(1 + JELLY.outline * 4);
    mesh.add(hull);
  }
  return mesh;
}

export default {
  stageId: 'shipped',
  build(ctx: WorldSetContext): WorldSet {
    const jelly = createJellyKit(ctx.tier !== 'low');
    const ramp = jelly.colors.yellow.gradientMap!;
    const hull = jelly.outline;
    jelly.body.dispose();
    jelly.head.dispose();
    jelly.arm.dispose();
    jelly.leg.dispose();
    jelly.eye.dispose();
    for (const m of Object.values(jelly.colors)) m.dispose();
    jelly.eyeMaterial.dispose();
    jelly.hull?.forEach((g) => g.dispose());
    jelly.armOutline?.dispose();

    const root = new Group();
    const projects = shippedProjects(ctx.snapshot);
    const width = shelfWidth(projects.length);
    const plank = new BoxGeometry(width, 0.12, 1.1);
    const legGeo = new BoxGeometry(0.14, SHELF.y, 0.14);
    const shelf = new Group();
    shelf.add(inkMesh(plank, PAPER, ramp, hull));
    shelf.position.y = SHELF.y;
    for (const x of [-(width / 2 - 0.15), width / 2 - 0.15]) {
      const legMesh = inkMesh(legGeo, PAPER, ramp, hull);
      legMesh.position.set(x, SHELF.y / 2, 0.4);
      shelf.add(legMesh);
    }
    root.add(shelf);

    const frameGeo = new ShapeGeometry(roundedRect(SHELF.boardW, SHELF.boardH, 0.07), 6);
    const faceGeo = new PlaneGeometry(SHELF.boardW - 0.07, SHELF.boardH - 0.07);
    const inkFrame = new MeshToonMaterial({ color: INK, gradientMap: ramp });
    const loader = new TextureLoader();
    const boards: { root: Group; face: Mesh }[] = [];
    let disposed = false;
    for (let i = 0; i < projects.length; i += 1) {
      const g = new Group();
      g.position.set(shelfBoardX(i, projects.length), SHELF.y + SHELF.boardH / 2 + 0.06, SHELF.z);
      g.rotation.y = 0.04;
      const frame = new Mesh(frameGeo, inkFrame);
      frame.position.z = -0.02;
      // Unlit white base: covers keep their original colours (§13); an ink base multiplied them to black.
      const face = new Mesh(faceGeo, new MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
      face.position.z = 0.01;
      const url = projectCoverSrc(projects[i]!);
      if (url) {
        const tex = loader.load(url, (t) => {
          if (disposed) t.dispose();
          else coverCrop(t, SHELF.boardW - 0.07, SHELF.boardH - 0.07);
        });
        tex.colorSpace = SRGBColorSpace;
        (face.material as MeshBasicMaterial).map = tex;
      }
      g.add(frame, face);
      g.visible = false;
      root.add(g);
      boards.push({ root: g, face });
    }

    const disposeMaterial = (mesh: Mesh) => {
      const m = mesh.material as MeshBasicMaterial | MeshToonMaterial;
      m.map?.dispose();
      m.dispose();
    };

    const lean = { ry: 0 };
    return {
      root,
      update(t, _time, hold = 0, speed = 0) {
        const count = boards.length;
        lean.ry = speed * 0.04 + hold * 0.06;
        shelf.rotation.y = lean.ry;
        shelf.rotation.z = speed * 0.012;
        for (let i = 0; i < count; i += 1) {
          const g = boards[i]!;
          g.root.visible = t > shippedMark(i, count);
          if (!g.root.visible) continue;
          const land = Math.max(0, t - shippedMark(i, count));
          g.root.rotation.z = 0.025 + speed * 0.03 * Math.sin(i + t * 12);
          g.root.position.y = SHELF.y + SHELF.boardH / 2 + 0.06 + hold * 0.05 * land;
        }
      },
      dispose() {
        disposed = true;
        for (const b of boards) {
          disposeMaterial(b.face);
          for (const child of b.root.children) {
            if (child instanceof Mesh) disposeMaterial(child);
          }
        }
        for (const child of shelf.children) {
          if (child instanceof Mesh) disposeMaterial(child);
        }
        plank.dispose();
        legGeo.dispose();
        frameGeo.dispose();
        faceGeo.dispose();
        inkFrame.dispose();
        hull?.dispose();
        root.clear();
      },
    };
  },
};