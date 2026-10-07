import { DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

import type { StageContext } from '../../stage-context';
import type { StackConfig } from '../stack-config';
import { STACK_CODE_SNIPPETS } from '../stack-code-snippets';
import { buildStackSheetTexture } from '../stack-sheet-texture';

export type CodeSheetsPoseParams = {
  progress: number;
  travel: number;
  time: number;
};

export type CodeSheetsSubject = {
  group: Group;
  pose: (params: CodeSheetsPoseParams) => void;
};

function envelope(z: number, zFar: number, zNear: number): number {
  const a = Math.min(Math.max((z - zFar) / 9, 0), 1);
  const b = 1 - Math.min(Math.max((z - (zNear - 3)) / 3, 0), 1);
  const s = (n: number) => n * n * (3 - 2 * n);
  return s(a) * s(b);
}

export function buildCodeSheetsSubject(ctx: StageContext, config: StackConfig): CodeSheetsSubject {
  const { tracker, palette } = ctx;
  const count = config.tunnel.sheetCount;
  const span = config.tunnel.zNear - config.tunnel.zFar;
  const sheetGeometry = tracker.track(new PlaneGeometry(0.4, 0.52));

  const seeds = [0.12, 0.45, 0.71, 0.88].slice(0, count);
  const sheets = seeds.map((at, i) => {
    const lines = STACK_CODE_SNIPPETS[i % STACK_CODE_SNIPPETS.length] ?? STACK_CODE_SNIPPETS[0];
    const map = buildStackSheetTexture(lines, palette, i);
    const material = tracker.track(
      new MeshBasicMaterial({
        map,
        color: palette.paper,
        transparent: true,
        opacity: 0,
        side: DoubleSide,
        depthWrite: false,
        toneMapped: false,
        fog: false,
      }),
    );
    const mesh = new Mesh(sheetGeometry, material);
    mesh.frustumCulled = false;
    const angle = i * 1.7 + 0.3;
    return { mesh, material, at, angle, radius: 3.4 + (i % 3) * 0.45, speed: 0.5 + i * 0.15 };
  });

  const group = new Group();
  if (sheets.length > 0) group.add(...sheets.map((s) => s.mesh));

  const along = (phase: number, shift: number): number =>
    config.tunnel.zFar + ((((phase + shift / span) % 1) + 1) % 1) * span;

  return {
    group,
    pose({ progress, travel, time }) {
      const shift = travel + progress * 9;
      for (const [i, sheet] of sheets.entries()) {
        const z = along(sheet.at, shift * sheet.speed * 0.8);
        const a = sheet.angle + time * 0.12;
        sheet.mesh.position.set(
          Math.cos(a) * sheet.radius,
          Math.sin(a) * sheet.radius * 0.7,
          z,
        );
        sheet.mesh.rotation.set(
          Math.sin(time * 0.4 + i) * 0.4,
          Math.sin(time * 0.35 + i) * 0.5,
          Math.sin(time * 0.5 + i) * 0.3,
        );
        sheet.material.opacity = envelope(z, config.tunnel.zFar, config.tunnel.zNear) * 0.28;
      }
    },
  };
}