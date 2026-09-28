import { Color, DataTexture, DoubleSide, RGBAFormat, ShaderMaterial, type Texture } from 'three';

import type { StageContext } from '../../stage-context';
import { PANE_GLASS_FRAGMENT, PANE_GLASS_VERTEX } from './pane-glass-shaders';

export type PaneGlassUniforms = {
  uMap: { value: Texture };
  uAspect: { value: number };
  uOpacity: { value: number };
  uBright: { value: number };
  uTime: { value: number };
  uSeed: { value: number };
  uRim: { value: Color };
  uTint: { value: Color };
  uSolid: { value: number };
  uSolidColor: { value: Color };
};

export type PaneGlassMaterial = ShaderMaterial & { uniforms: PaneGlassUniforms };

function solidTexture(ctx: StageContext, hex: string): Texture {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  const data = new Uint8Array([
    (n >> 16) & 255,
    (n >> 8) & 255,
    n & 255,
    255,
  ]);
  const tex = new DataTexture(data, 1, 1, RGBAFormat);
  tex.needsUpdate = true;
  return ctx.tracker.track(tex);
}

function mixHex(a: string, b: string, t: number): string {
  const parse = (hex: string) => Number.parseInt(hex.replace('#', ''), 16);
  const ca = parse(a);
  const cb = parse(b);
  const ch = (shift: number) =>
    Math.round(((ca >> shift) & 255) * (1 - t) + ((cb >> shift) & 255) * t);
  const rgb = (ch(16) << 16) | (ch(8) << 8) | ch(0);
  return `#${rgb.toString(16).padStart(6, '0')}`;
}

export function createPaneGlassMaterial(
  ctx: StageContext,
  opts: {
    map?: Texture;
    solidColor?: string;
    aspect: number;
    seed: number;
  },
): PaneGlassMaterial {
  const { palette } = ctx;
  const rim = new Color(mixHex(palette.paper, palette.accent, 0.45));
  const tint = new Color(palette.accentSoft);
  const solid = opts.map ? 0 : 1;
  const map = opts.map ?? solidTexture(ctx, opts.solidColor ?? palette.inkRaised);

  const material = new ShaderMaterial({
    uniforms: {
      uMap: { value: map },
      uAspect: { value: opts.aspect },
      uOpacity: { value: 1 },
      uBright: { value: 1 },
      uTime: { value: 0 },
      uSeed: { value: opts.seed },
      uRim: { value: rim },
      uTint: { value: tint },
      uSolid: { value: solid },
      uSolidColor: { value: new Color(opts.solidColor ?? palette.inkRaised) },
    },
    vertexShader: PANE_GLASS_VERTEX,
    fragmentShader: PANE_GLASS_FRAGMENT,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  }) as PaneGlassMaterial;

  return ctx.tracker.track(material);
}